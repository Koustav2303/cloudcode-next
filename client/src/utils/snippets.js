let isSnippetsRegistered = false;

export const registerCustomSnippets = (monaco) => {
  if (isSnippetsRegistered) return;
  isSnippetsRegistered = true;

  monaco.languages.registerCompletionItemProvider('html', {
    provideCompletionItems: (model, position) => {
      return {
        suggestions: [
          {
            label: '!',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '<!DOCTYPE html>\n<html lang="en">\n<head>\n\t<meta charset="UTF-8">\n\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\n\t<title>${1:Document}</title>\n</head>\n<body>\n\t${2}\n</body>\n</html>',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'Standard HTML5 Boilerplate',
          },
          {
            label: '!tailwind',
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: '<!DOCTYPE html>\n<html lang="en">\n<head>\n\t<meta charset="UTF-8">\n\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\n\t<title>${1:Tailwind App}</title>\n\t<script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-gray-900 text-white flex items-center justify-center min-h-screen">\n\t${2:<h1 class="text-4xl font-bold">Hello Tailwind</h1>}\n</body>\n</html>',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            documentation: 'HTML5 Boilerplate with Tailwind CSS CDN',
          }
        ]
      };
    }
  });

  const jsReactSuggestions = [
    {
      label: 'rafce',
      kind: monaco.languages.CompletionItemKind.Snippet,
      insertText: 'import React from \'react\';\n\nconst ${1:ComponentName} = () => {\n  return (\n    <div>\n      ${2}\n    </div>\n  );\n};\n\nexport default ${1:ComponentName};',
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      documentation: 'React Arrow Function Component Export',
    },
    {
      label: 'us',
      kind: monaco.languages.CompletionItemKind.Snippet,
      insertText: 'const [${1:state}, set${1/(.*)/${1:/capitalize}/}] = useState(${2:initialState});',
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      documentation: 'React useState Hook',
    },
    {
      label: 'ue',
      kind: monaco.languages.CompletionItemKind.Snippet,
      insertText: 'useEffect(() => {\n  ${1}\n  \n  return () => {\n    ${2}\n  };\n}, [${3}]);',
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      documentation: 'React useEffect Hook',
    },
    {
      label: 'clg',
      kind: monaco.languages.CompletionItemKind.Snippet,
      insertText: 'console.log(${1});',
      insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
      documentation: 'Log to console',
    }
  ];

  monaco.languages.registerCompletionItemProvider('javascript', { provideCompletionItems: () => ({ suggestions: jsReactSuggestions }) });
  monaco.languages.registerCompletionItemProvider('typescript', { provideCompletionItems: () => ({ suggestions: jsReactSuggestions }) });
};