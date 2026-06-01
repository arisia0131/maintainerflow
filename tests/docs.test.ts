import { describe, expect, it } from 'vitest';
import { generateAgentsMd, improveContributingMd } from '../src/analyzers/docs.js';

describe('repository docs generation', () => {
  it('generates an AGENTS.md draft with maintainer automation guidance', () => {
    const doc = generateAgentsMd({ projectName: 'MaintainerFlow', packageManager: 'npm' });

    expect(doc).toContain('# AGENTS.md');
    expect(doc).toContain('npm test');
    expect(doc).toContain('Never commit API keys');
  });

  it('improves CONTRIBUTING.md with issue and PR expectations', () => {
    const doc = improveContributingMd('# Contributing\n\nThanks!');

    expect(doc).toContain('## Issue reports');
    expect(doc).toContain('## Pull requests');
    expect(doc).toContain('reproduction steps');
  });
});
