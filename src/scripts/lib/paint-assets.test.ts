beforeEach(() => vi.resetModules());

/**
 * Triggers the browser image load or error callback without external requests.
 *
 * @param fail
 */
function images(fail = false) {
  const sources: string[] = [];
  vi.stubGlobal(
    'Image',
    class extends EventTarget {
      public set src(value: string) {
        sources.push(value);
        globalThis.queueMicrotask(() => this.dispatchEvent(new Event(fail ? 'error' : 'load')));
      }
    },
  );
  return sources;
}

test('preloads both resources and retrieves cached assets', async () => {
  const sources = images();
  const { getPaintAsset, PaintResourceName } = await import('./paint-assets');
  expect(sources).toHaveLength(2);
  expect(getPaintAsset(PaintResourceName.Boom).src).toContain('/icons/boom.png');
  expect(getPaintAsset(PaintResourceName.Flag).src).toContain('/icons/flag.png');
  expect(getPaintAsset(PaintResourceName.Flag)).toBe(getPaintAsset(PaintResourceName.Flag));
  expect(() => getPaintAsset('missing' as typeof PaintResourceName.Boom)).toThrow('not found');
});

test('resolves asset URLs against the document base URL', async () => {
  const base = globalThis.document.createElement('base');
  base.href = 'https://example.com/magawa/';
  globalThis.document.head.append(base);
  const sources = images();
  try {
    await import('./paint-assets');
  } finally {
    base.remove();
  }
  expect(sources).toEqual(['https://example.com/magawa/icons/boom.png', 'https://example.com/magawa/icons/flag.png']);
});

test('rejects module loading when an image fails', async () => {
  images(true);
  await expect(import('./paint-assets')).rejects.toThrow('Failed to load image');
});
