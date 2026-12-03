import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { preliminarySections } from './report_sections/section_preliminary.mjs';
import { ch1IntroSections } from './report_sections/section_ch1_intro.mjs';
import { ch2LitSections } from './report_sections/section_ch2_lit.mjs';
import { ch3SrsSections } from './report_sections/section_ch3_srs.mjs';
import { ch4ArchSections } from './report_sections/section_ch4_arch.mjs';
import { ch5CodeSections } from './report_sections/section_ch5_code.mjs';
import { ch6UiSections } from './report_sections/section_ch6_ui.mjs';
import { ch7TestSections } from './report_sections/section_ch7_test.mjs';
import { ch8DevopsSections } from './report_sections/section_ch8_devops.mjs';
import { ch9ConclusionSections } from './report_sections/section_ch9_conclusion.mjs';
import { ch10RefsAppendicesSections } from './report_sections/section_ch10_refs_appendices.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const allSections = [
  ...preliminarySections,
  ...ch1IntroSections,
  ...ch2LitSections,
  ...ch3SrsSections,
  ...ch4ArchSections,
  ...ch5CodeSections,
  ...ch6UiSections,
  ...ch7TestSections,
  ...ch8DevopsSections,
  ...ch9ConclusionSections,
  ...ch10RefsAppendicesSections
];

const outputPath = path.join(__dirname, 'report_data.json');
fs.writeFileSync(outputPath, JSON.stringify(allSections, null, 2), 'utf8');

console.log(`Successfully assembled ${allSections.length} report elements into ${outputPath}`);
