#!/usr/bin/env node
/**
 * Fact Extractor CLI - Extract structured facts from text
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Configurable via environment
const KB_PATH = process.env.KNOWLEDGE_BASE_PATH || 
  path.join(__dirname, 'knowledge-base');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function genId(prefix) {
  return `${prefix}-${crypto.randomBytes(2).toString('hex')}`;
}

function extractFacts(text) {
  const facts = [];
  text.split('\n').forEach((line, idx) => {
    const cleaned = line.trim().replace(/^[-*•]\s*|^\d+\.\s*/, '');
    if (cleaned.length > 10 && cleaned.length < 200) {
      facts.push({
        id: genId('fact'),
        fact: cleaned,
        category: 'note',
        status: 'active'
      });
    }
  });
  return facts.slice(0, 50);
}

function processFile(filePath) {
  console.log(`\nProcessing: ${filePath}\n`);
  const content = fs.readFileSync(filePath, 'utf-8');
  const facts = extractFacts(content);
  facts.forEach(f => console.log(`  • ${f.fact.slice(0, 80)}${f.fact.length > 80 ? '...' : ''}`));
  console.log(`\nExtracted ${facts.length} facts.\n`);
  return facts;
}

function saveEntity(name, facts) {
  const entityDir = path.join(KB_PATH, name.toLowerCase().replace(/\s+/g, '-'));
  ensureDir(entityDir);
  
  const itemsPath = path.join(entityDir, 'items.json');
  let existing = { facts: [], lastUpdated: null };
  if (fs.existsSync(itemsPath)) {
    try { existing = JSON.parse(fs.readFileSync(itemsPath, 'utf-8')); } catch (e) {}
  }
  
  const newFacts = facts.map(f => ({
    id: f.id, fact: f.fact, category: f.category,
    timestamp: new Date().toISOString(), source: 'fact-extractor', status: 'active'
  }));
  
  const updated = { facts: [...existing.facts, ...newFacts], lastUpdated: new Date().toISOString() };
  fs.writeFileSync(itemsPath, JSON.stringify(updated, null, 2));
  
  fs.writeFileSync(path.join(entityDir, 'summary.md'),
    `# ${name}\n\n${updated.facts.length} facts tracked\n`);
  
  console.log(`Updated: ${name}\n`);
}

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === 'file') {
  const fp = args[1];
  if (!fp) { console.log('Usage: file <path>'); process.exit(1); }
  if (!fs.existsSync(fp)) { console.log('File not found'); process.exit(1); }
  processFile(fp);

} else if (cmd === 'add') {
  const name = args[1], fp = args[2];
  if (!name || !fp) { console.log('Usage: add <entity-name> <path>'); process.exit(1); }
  ensureDir(KB_PATH);
  if (!fs.existsSync(fp)) { console.log('File not found'); process.exit(1); }
  saveEntity(name, processFile(fp));

} else if (cmd === 'status') {
  ensureDir(KB_PATH);
  const entities = fs.readdirSync(KB_PATH).filter(e => 
    fs.statSync(path.join(KB_PATH, e)).isDirectory()
  );
  console.log(`\nEntities: ${entities.length}\n`);
  entities.forEach(e => console.log(`  • ${e}`));
  console.log();

} else {
  console.log(`
Fact Extractor CLI

Commands:
  file <path>      Extract facts (preview)
  add <name> <path>  Save to knowledge base
  status           Show entities

Set KNOWLEDGE_BASE_PATH to customize storage location.
`);
}
