# Fact Extractor CLI

Extract structured facts from text into JSON format.

## Usage

```bash
# Preview facts from file
node fact-extractor.js file ./notes.md

# Save to knowledge base
node fact-extractor.js add project-name ./notes.md

# Show status
node fact-extractor.js status
```

## Setup

```bash
npm install
```

## Configuration

Set output path:
```bash
export KNOWLEDGE_BASE_PATH="/path/to/knowledge-base"
```

## Output Format

Creates JSON files with structured facts:
```json
{
  "facts": [
    { "id": "xxx", "fact": "...", "category": "..." }
  ]
}
```
