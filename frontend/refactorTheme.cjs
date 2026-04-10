const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  fs.readdirSync(dir).forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      if (file !== 'node_modules') {
        filelist = walkSync(filePath, filelist);
      }
    } else if (filePath.endsWith('.jsx')) {
      filelist.push(filePath);
    }
  });
  return filelist;
};

const replaceThemeClasses = () => {
  const srcPath = path.join(__dirname, 'src');
  const files = walkSync(srcPath);
  let changedFilesCount = 0;

  files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let newContent = content;

    // Use a negative lookbehind that allows spaces or quotes before it
    const makeReg = (str) => new RegExp(`(?<!dark:|hover:|focus:)\\b${str.replace(/\[/g, '\\[').replace(/\]/g, '\\]')}(?!\\w|-|[a-zA-Z0-9])`, 'ig');

    const rules = [
      { pattern: /(?<!dark:|hover:|focus:)\btext-white(?!\w|-)/g, replacement: 'text-gray-900 dark:text-white' },
      { pattern: /(?<!dark:|hover:|focus:)\btext-gray-400(?!\w|-)/g, replacement: 'text-gray-600 dark:text-gray-400' },
      { pattern: /(?<!dark:|hover:|focus:)\bborder-gray-800(?!\w|-)/g, replacement: 'border-gray-200 dark:border-gray-800' },
      { pattern: /(?<!dark:|hover:|focus:)\bborder-gray-700(?!\w|-)/g, replacement: 'border-gray-200 dark:border-gray-700' },
      { pattern: /(?<!dark:|hover:|focus:)\bbg-gray-800(?!\w|-)/g, replacement: 'bg-gray-100 dark:bg-gray-800' },
      { pattern: /(?<!dark:|hover:|focus:)\bbg-gray-900(?!\w|-)/g, replacement: 'bg-gray-50 dark:bg-gray-900' },
      
      { pattern: makeReg('bg-[#0B0F1A]'), replacement: 'bg-white dark:bg-[#0B0F1A]' },
      { pattern: makeReg('bg-[#0f172a]'), replacement: 'bg-white dark:bg-[#0f172a]' },
      { pattern: makeReg('bg-[#111827]'), replacement: 'bg-white dark:bg-[#111827]' },
      { pattern: makeReg('bg-[#020617]'), replacement: 'bg-white dark:bg-[#020617]' },
      { pattern: makeReg('bg-[#1E293B]'), replacement: 'bg-white dark:bg-[#1E293B]' },
    ];

    rules.forEach(rule => {
      newContent = newContent.replace(rule.pattern, rule.replacement);
    });

    if (newContent !== content) {
      fs.writeFileSync(file, newContent, 'utf8');
      changedFilesCount++;
      console.log(`Updated: ${path.basename(file)}`);
    }
  });
  
  console.log(`Updated ${changedFilesCount} files.`);
};

replaceThemeClasses();
