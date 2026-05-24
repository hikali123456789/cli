import { expect } from 'chai';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import { fileExists } from '../../../src/domains/models/SpecificationFile';

describe('fileExists()', () => {
  const tmpDir = path.join(os.tmpdir(), 'asyncapi-cli-test-' + Date.now());
  const files: string[] = [];

  before(async () => {
    await fs.mkdir(tmpDir, { recursive: true });
  });

  after(async () => {
    for (const f of files) {
      try { await fs.unlink(f); } catch { /* best effort */ }
    }
    try { await fs.rmdir(tmpDir); } catch { /* best effort */ }
  });

  function tmpFile(name: string): string {
    const p = path.join(tmpDir, name);
    files.push(p);
    return p;
  }

  it('returns true for a valid .yaml file', async () => {
    const p = tmpFile('simple.yaml');
    await fs.writeFile(p, 'asyncapi: 3.0.0', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('returns true for a valid .yml file', async () => {
    const p = tmpFile('simple.yml');
    await fs.writeFile(p, 'asyncapi: 3.0.0', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('returns true for a valid .json file', async () => {
    const p = tmpFile('simple.json');
    await fs.writeFile(p, '{"asyncapi":"3.0.0"}', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('handles multi-dot filenames like my.asyncapi.yaml', async () => {
    const p = tmpFile('my.asyncapi.yaml');
    await fs.writeFile(p, 'asyncapi: 3.0.0', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('handles multi-dot filenames like my.api.spec.yml', async () => {
    const p = tmpFile('my.api.spec.yml');
    await fs.writeFile(p, 'asyncapi: 3.0.0', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('handles multi-dot filenames like api.v2.spec.json', async () => {
    const p = tmpFile('api.v2.spec.json');
    await fs.writeFile(p, '{"asyncapi":"3.0.0"}', 'utf8');
    expect(await fileExists(p)).to.equal(true);
  });

  it('rejects files with unsupported extensions', async () => {
    const p = tmpFile('readme.txt');
    await fs.writeFile(p, 'hello', 'utf8');
    // fileExists should throw an ErrorLoadingSpec for invalid files
    try {
      await fileExists(p);
      expect.fail('expected throw for .txt file');
    } catch (e: unknown) {
      expect((e as Error).message).to.match(/invalid|Unable|not a valid/i);
    }
  });

  it('rejects files with only one segment (no extension)', async () => {
    const p = tmpFile('noextension');
    await fs.writeFile(p, 'asyncapi: 3.0.0', 'utf8');
    try {
      await fileExists(p);
      expect.fail('expected throw for file with no extension');
    } catch (e: unknown) {
      expect((e as Error).message).to.match(/invalid|Unable|not a valid/i);
    }
  });
});
