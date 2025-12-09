# Medical Report Editor - Web Component

A fully self-contained, framework-agnostic web component for creating medical reports with A4 page layout. Works seamlessly with vanilla JavaScript, React, Angular, Vue, .NET, and any other web framework.

## Features

- ✅ **A4 Page Layout** - Professional 210mm x 297mm page format
- ✅ **Rich Text Editing** - Bold, italic, underline, alignment, colors, font sizes
- ✅ **Multiple Block Types** - Headers, text, images, bullet lists, numbered lists
- ✅ **Image Support** - Upload, drag-drop, or paste image URLs
- ✅ **Nested Lists** - Tab/Shift+Tab for list indentation
- ✅ **Split Panes** - Divide workspace vertically or horizontally
- ✅ **Customizable Margins** - Adjust page margins in real-time
- ✅ **Resizable Blocks** - Drag to resize text blocks
- ✅ **Context Menu** - Right-click for quick actions
- ✅ **Shadow DOM** - Fully encapsulated styles (no CSS conflicts)
- ✅ **Zero Dependencies** - No external libraries required
- ✅ **Framework Agnostic** - Works everywhere

## Installation

### NPM (Recommended)

```bash
npm install medical-report-editor
```

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/medical-report-editor@1.0.0/dist/medical-report-editor.js"></script>
```

### Local Download

Download `medical-report-editor.js` from the `dist` folder and include it in your project:

```html
<script src="path/to/medical-report-editor.js"></script>
```

## Quick Start

### Vanilla JavaScript / HTML

```html
<!DOCTYPE html>
<html>
<head>
  <title>Medical Report Editor</title>
  <style>
    medical-report-editor {
      display: block;
      width: 100%;
      height: 800px;
    }
  </style>
</head>
<body>
  <medical-report-editor id="editor"></medical-report-editor>
  
  <script src="medical-report-editor.js"></script>
  <script>
    const editor = document.getElementById('editor');
    
    // Get content
    const content = editor.getContent();
    
    // Set content
    editor.setContent('<div>...</div>');
    
    // Clear editor
    editor.clear();
    
    // Export to JSON
    const data = editor.exportToJSON();
  </script>
</body>
</html>
```

### React

```jsx
import React, { useRef } from 'react';
import 'medical-report-editor';

function App() {
  const editorRef = useRef(null);
  
  const handleSave = () => {
    const content = editorRef.current.getContent();
    console.log(content);
    // Save to backend
  };
  
  return (
    <div>
      <button onClick={handleSave}>Save Report</button>
      <medical-report-editor 
        ref={editorRef} 
        style={{ width: '100%', height: '800px' }}
      />
    </div>
  );
}

export default App;
```

### Angular

**app.module.ts:**
```typescript
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import 'medical-report-editor';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

**app.component.html:**
```html
<medical-report-editor #editor></medical-report-editor>
<button (click)="saveReport()">Save</button>
```

**app.component.ts:**
```typescript
import { Component, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  @ViewChild('editor') editor!: ElementRef;
  
  saveReport() {
    const content = this.editor.nativeElement.getContent();
    console.log(content);
  }
}
```

### Vue

```vue
<template>
  <div>
    <button @click="saveReport">Save Report</button>
    <medical-report-editor ref="editor" style="width: 100%; height: 800px;" />
  </div>
</template>

<script>
import 'medical-report-editor';

export default {
  methods: {
    saveReport() {
      const content = this.$refs.editor.getContent();
      console.log(content);
    }
  }
}
</script>
```

### .NET Blazor

```razor
@page "/medical-report"
@inject IJSRuntime JS

<medical-report-editor id="editor" style="width: 100%; height: 800px;"></medical-report-editor>
<button @onclick="SaveReport">Save Report</button>

@code {
    private async Task SaveReport()
    {
        var content = await JS.InvokeAsync<string>(
            "eval", 
            "document.getElementById('editor').getContent()"
        );
        
        // Save content
        Console.WriteLine(content);
    }
}
```

## API Reference

### Methods

#### `getContent(): string`
Returns the HTML content of the editor.

```javascript
const html = editor.getContent();
```

#### `setContent(html: string): void`
Sets the HTML content of the editor.

```javascript
editor.setContent('<div class="pane">...</div>');
```

#### `clear(): void`
Clears all content and resets the editor to initial state.

```javascript
editor.clear();
```

#### `exportToJSON(): object`
Exports the editor content as JSON with timestamp.

```javascript
const data = editor.exportToJSON();
// Returns: { content: string, timestamp: string }
```

### Styling

The component uses Shadow DOM, so styles are fully encapsulated. To style the component container:

```css
medical-report-editor {
  display: block;
  width: 100%;
  height: 800px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
```

## Features Guide

### Text Formatting
- **Bold**: Click B button or Ctrl+B
- **Italic**: Click I button or Ctrl+I
- **Underline**: Click U button or Ctrl+U
- **Alignment**: Left, Center, Right buttons
- **Font Size**: Use dropdown or +/- buttons (10px - 48px)
- **Color**: Click color picker

### Block Types
- **Header**: Large heading text
- **Text**: Regular paragraph text
- **Image**: Upload, drag-drop, or paste URL
- **Bullet List**: Unordered list with disc markers
- **Numbered List**: Ordered list with numbers

### List Nesting
- **Indent**: Press Tab key
- **Outdent**: Press Shift+Tab
- Supports 3 levels of nesting with different markers

### Image Blocks
- Upload from computer
- Drag and drop image files
- Paste image URLs
- Images auto-fill the pane
- Hover to change or remove

### Split Panes
- Right-click on pane → "Split Vertically" or "Split Horizontally"
- Drag the resizer to adjust pane sizes
- Remove panes via context menu

### Page Margins
- Adjust Top, Right, Bottom, Left margins
- Values in millimeters (0-50mm)
- Real-time preview

### Block Resizing
- Drag the resize handle at bottom-right of blocks
- Minimum height: 40px

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Opera: ✅ Full support
- IE11: ❌ Not supported (use polyfills)

## Examples

See the `demo` folder for complete examples:
- `demo.html` - Vanilla JavaScript demo
- `demo-react.html` - React integration demo
- `demo-angular.html` - Angular integration guide

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Changelog

### v1.0.0 (2025-12-09)
- Initial release
- A4 page layout with customizable margins
- Rich text editing with formatting tools
- Multiple block types (header, text, image, lists)
- Image upload, drag-drop, and URL support
- Nested lists with Tab/Shift+Tab
- Split panes with resizable dividers
- Context menu for quick actions
- Shadow DOM encapsulation
- Framework-agnostic web component
