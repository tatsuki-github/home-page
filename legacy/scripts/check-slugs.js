const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'content', 'posts');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
const posts = files.map(f => {
  const content = fs.readFileSync(path.join(dir, f), 'utf8');
  const match = content.match(/^slug:\s*(.*)$/m);
  const titleMatch = content.match(/^title:\s*(.*)$/m);
  return { 
    file: f, 
    slug: match ? match[1].trim() : 'NO_SLUG', 
    title: titleMatch ? titleMatch[1].trim() : 'NO_TITLE'
  };
});

console.log('Total posts:', posts.length);
console.log('\n--- Suspicious slugs ---');
posts.forEach(p => {
  if (p.slug === 'NO_SLUG' || p.slug === '' || p.slug.includes('/')) {
    console.log('PROBLEM:', JSON.stringify(p));
  }
});

console.log('\n--- Slugs with draft ---');
posts.filter(p => p.slug.includes('draft')).forEach(p => console.log(JSON.stringify(p)));

console.log('\n--- All slugs ---');
posts.forEach(p => console.log(p.slug, ' <--', p.file));
