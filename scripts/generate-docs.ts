import fs from 'node:fs';
import path from 'node:path';
import { ALL_STATES } from '../src/data/allStates';
import { GLOBAL_ERAS } from '../src/data/globalEras';
import { IDEOLOGIES_CATALOG } from '../src/data/ideologiesCatalog';
import {
  generateGlobalEraMarkdown,
  generateIdeologiesCatalogMarkdown,
  generateRepositoryReadme,
  generateStateMarkdown,
  validateDatasetIntegrity,
} from '../src/lib/atlasEngine';

const rootDir = process.cwd();
const docsDir = path.join(rootDir, 'docs');

function writeFileEnsureDir(targetPath: string, content: string): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, 'utf-8');
}

const report = validateDatasetIntegrity(ALL_STATES);

writeFileEnsureDir(path.join(docsDir, 'README.md'), generateRepositoryReadme(ALL_STATES));
writeFileEnsureDir(
  path.join(docsDir, 'epoche', '01-prima-guerra-mondiale.md'),
  generateGlobalEraMarkdown(GLOBAL_ERAS.ww1)
);
writeFileEnsureDir(
  path.join(docsDir, 'epoche', '02-seconda-guerra-mondiale.md'),
  generateGlobalEraMarkdown(GLOBAL_ERAS.ww2)
);
writeFileEnsureDir(
  path.join(docsDir, 'epoche', '03-era-moderna.md'),
  generateGlobalEraMarkdown(GLOBAL_ERAS.modern)
);
writeFileEnsureDir(
  path.join(docsDir, 'ideologie', 'tassonomia-ideologie.md'),
  generateIdeologiesCatalogMarkdown(IDEOLOGIES_CATALOG)
);

for (const state of ALL_STATES) {
  writeFileEnsureDir(
    path.join(docsDir, 'stati', state.region, `${state.slug}.md`),
    generateStateMarkdown(state)
  );
}

console.log(
  `Generated Markdown archive in docs/: ${report.totalStates} states, ${report.totalIdeologyEntries} ideology entries, ${report.totalExponents} exponents.`
);
