# Getting Started with Medical Report Editor Web Component

## Quick Overview

The Medical Report Editor is now available as a **Web Component** that can be integrated into any web application, regardless of the framework you're using.

## What You've Got

```
web-component/
├── dist/
│   ├── medical-report-editor.js      # Main component file
│   └── medical-report-editor.d.ts    # TypeScript definitions
├── demo/
│   ├── demo.html                     # Vanilla JS demo
│   ├── demo-react.html               # React integration demo
│   └── demo-angular.html             # Angular integration guide
├── README.md                         # Full documentation
├── INTEGRATION-GUIDE.md              # Framework-specific guides
├── package.json                      # NPM package configuration
└── LICENSE                           # MIT License
```

## Test It Locally

### Option 1: Open Demo Files Directly

1. Navigate to `web-component/demo/`
2. Open `demo.html` in your browser
3. Start creating medical reports!

### Option 2: Use a Local Server

```bash
# Navigate to the web-component folder
cd web-component

# Start a simple HTTP server (Python 3)
python -m http.server 8000

# Or use Node.js http-server
npx http-server -p 8000

# Open in browser
# http://localhost:8000/demo/demo.html
```

## Quick Integration Examples

### Vanilla JavaScript

```html
<!DOCTYPE html>
<html>
<head>
  <title>Medical Report</title>
</head>
<body>
  <medical-report-editor id="editor" style="width:100%; height:800px;"></medical-report-editor>
  
  <script src="dist/medical-report-editor.js"></script>
  <script>
    const editor = document.getElementById('editor');
    const content = editor.getContent(); // Get HTML
    editor.setContent('<div>...</div>'); // Set HTML
    editor.clear(); // Clear all
  </script>
</body>
</html>
```

### React

```jsx
import 'medical-report-editor';

function App() {
  const editorRef = useRef(null);
  
  return (
    <medical-report-editor 
      ref={editorRef}
      style={{ width: '100%', height: '800px' }}
    />
  );
}
```

### Angular

```typescript
// app.module.ts
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import 'medical-report-editor';

@NgModule({
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
```

```html
<!-- component.html -->
<medical-report-editor #editor></medical-report-editor>
```

## API Methods

```javascript
// Get content
const html = editor.getContent();

// Set content
editor.setContent('<div>...</div>');

// Clear editor
editor.clear();

// Export to JSON
const data = editor.exportToJSON();
// Returns: { content: string, timestamp: string }
```

## Publishing to NPM (Optional)

If you want to publish this as an NPM package:

```bash
# 1. Update package.json with your details
# 2. Login to NPM
npm login

# 3. Publish
npm publish
```

Then anyone can install it:

```bash
npm install medical-report-editor
```

## Using via CDN (Future)

Once published to NPM, it will be available via CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/medical-report-editor@1.0.0/dist/medical-report-editor.js"></script>
```

## Features

✅ **A4 Page Layout** - Professional document format  
✅ **Rich Text Editing** - Bold, italic, underline, colors, sizes  
✅ **Multiple Blocks** - Headers, text, images, lists  
✅ **Image Support** - Upload, drag-drop, paste URLs  
✅ **Split Panes** - Divide workspace  
✅ **Customizable Margins** - Adjust page margins  
✅ **Nested Lists** - Tab/Shift+Tab for indentation  
✅ **Shadow DOM** - No CSS conflicts  
✅ **Zero Dependencies** - Completely self-contained  
✅ **Framework Agnostic** - Works everywhere  

## Next Steps

1. **Try the demos** - Open `demo/demo.html` in your browser
2. **Read the docs** - Check out `README.md` for full API reference
3. **Integration guides** - See `INTEGRATION-GUIDE.md` for your framework
4. **Customize** - The component is fully self-contained and ready to use

## Support

- **Documentation**: See `README.md`
- **Integration Help**: See `INTEGRATION-GUIDE.md`
- **Examples**: Check the `demo/` folder
- **Issues**: Open an issue on GitHub

## Your Original Code

Your original application files remain **completely untouched**:
- `index.html` - Original demo
- `main.js` - Original JavaScript
- `style.css` - Original styles

The web component is a **separate, standalone version** in the `web-component/` folder.

---

**Enjoy building with the Medical Report Editor Web Component! 🎉**
