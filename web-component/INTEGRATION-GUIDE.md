# Integration Guide - Medical Report Editor

Complete guide for integrating the Medical Report Editor web component into different frameworks and platforms.

## Table of Contents

1. [Vanilla JavaScript](#vanilla-javascript)
2. [React](#react)
3. [Angular](#angular)
4. [Vue.js](#vuejs)
5. [Svelte](#svelte)
6. [.NET Blazor](#net-blazor)
7. [WordPress](#wordpress)
8. [Next.js](#nextjs)
9. [Nuxt.js](#nuxtjs)

---

## Vanilla JavaScript

### Installation

```html
<script src="https://cdn.jsdelivr.net/npm/medical-report-editor@1.0.0/dist/medical-report-editor.js"></script>
```

### Usage

```html
<!DOCTYPE html>
<html>
<head>
  <style>
    medical-report-editor {
      display: block;
      width: 100%;
      height: 800px;
    }
  </style>
</head>
<body>
  <button onclick="saveReport()">Save</button>
  <medical-report-editor id="editor"></medical-report-editor>
  
  <script src="medical-report-editor.js"></script>
  <script>
    const editor = document.getElementById('editor');
    
    function saveReport() {
      const content = editor.getContent();
      fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
    }
  </script>
</body>
</html>
```

---

## React

### Installation

```bash
npm install medical-report-editor
```

### TypeScript Setup

Create `medical-report-editor.d.ts` in your `src` folder:

```typescript
declare namespace JSX {
  interface IntrinsicElements {
    'medical-report-editor': any;
  }
}
```

### Component Example

```tsx
import React, { useRef, useEffect } from 'react';
import 'medical-report-editor';

interface MedicalReportEditor extends HTMLElement {
  getContent(): string;
  setContent(html: string): void;
  clear(): void;
  exportToJSON(): { content: string; timestamp: string };
}

function MedicalReportApp() {
  const editorRef = useRef<MedicalReportEditor>(null);
  
  const handleSave = async () => {
    if (editorRef.current) {
      const content = editorRef.current.getContent();
      
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
    }
  };
  
  const handleLoad = async () => {
    const response = await fetch('/api/reports/123');
    const data = await response.json();
    
    if (editorRef.current) {
      editorRef.current.setContent(data.content);
    }
  };
  
  return (
    <div className="app">
      <div className="toolbar">
        <button onClick={handleSave}>Save</button>
        <button onClick={handleLoad}>Load</button>
        <button onClick={() => editorRef.current?.clear()}>Clear</button>
      </div>
      
      <medical-report-editor 
        ref={editorRef}
        style={{ width: '100%', height: '800px' }}
      />
    </div>
  );
}

export default MedicalReportApp;
```

---

## Angular

### Installation

```bash
npm install medical-report-editor
```

### Module Configuration

**app.module.ts:**

```typescript
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { AppComponent } from './app.component';

// Import the web component
import 'medical-report-editor';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule
  ],
  providers: [],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // Required for custom elements
})
export class AppModule { }
```

### Component

**medical-report.component.html:**

```html
<div class="container">
  <div class="toolbar">
    <button (click)="saveReport()">Save Report</button>
    <button (click)="loadReport()">Load Report</button>
    <button (click)="clearEditor()">Clear</button>
    <button (click)="exportReport()">Export JSON</button>
  </div>
  
  <medical-report-editor 
    #editor 
    style="width: 100%; height: 800px;">
  </medical-report-editor>
</div>
```

**medical-report.component.ts:**

```typescript
import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface MedicalReportEditor extends HTMLElement {
  getContent(): string;
  setContent(html: string): void;
  clear(): void;
  exportToJSON(): { content: string; timestamp: string };
}

@Component({
  selector: 'app-medical-report',
  templateUrl: './medical-report.component.html',
  styleUrls: ['./medical-report.component.css']
})
export class MedicalReportComponent implements AfterViewInit {
  @ViewChild('editor') editor!: ElementRef<MedicalReportEditor>;
  
  constructor(private http: HttpClient) {}
  
  ngAfterViewInit() {
    console.log('Editor ready:', this.editor.nativeElement);
  }
  
  saveReport() {
    const content = this.editor.nativeElement.getContent();
    
    this.http.post('/api/reports', { content })
      .subscribe({
        next: (response) => console.log('Saved:', response),
        error: (error) => console.error('Error:', error)
      });
  }
  
  loadReport() {
    this.http.get<{ content: string }>('/api/reports/123')
      .subscribe({
        next: (data) => {
          this.editor.nativeElement.setContent(data.content);
        },
        error: (error) => console.error('Error:', error)
      });
  }
  
  clearEditor() {
    if (confirm('Clear the editor?')) {
      this.editor.nativeElement.clear();
    }
  }
  
  exportReport() {
    const data = this.editor.nativeElement.exportToJSON();
    const blob = new Blob([JSON.stringify(data, null, 2)], 
      { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
```

---

## Vue.js

### Installation

```bash
npm install medical-report-editor
```

### Component

**MedicalReportEditor.vue:**

```vue
<template>
  <div class="medical-report-container">
    <div class="toolbar">
      <button @click="saveReport">Save Report</button>
      <button @click="loadReport">Load Report</button>
      <button @click="clearEditor">Clear</button>
    </div>
    
    <medical-report-editor 
      ref="editor"
      style="width: 100%; height: 800px;"
    />
  </div>
</template>

<script>
import 'medical-report-editor';

export default {
  name: 'MedicalReportEditor',
  
  mounted() {
    console.log('Editor mounted:', this.$refs.editor);
  },
  
  methods: {
    async saveReport() {
      const content = this.$refs.editor.getContent();
      
      try {
        const response = await fetch('/api/reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content })
        });
        
        console.log('Saved:', await response.json());
      } catch (error) {
        console.error('Error:', error);
      }
    },
    
    async loadReport() {
      try {
        const response = await fetch('/api/reports/123');
        const data = await response.json();
        this.$refs.editor.setContent(data.content);
      } catch (error) {
        console.error('Error:', error);
      }
    },
    
    clearEditor() {
      if (confirm('Clear the editor?')) {
        this.$refs.editor.clear();
      }
    }
  }
}
</script>

<style scoped>
.medical-report-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.toolbar button {
  padding: 8px 16px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.toolbar button:hover {
  background: #1d4ed8;
}
</style>
```

---

## Svelte

### Installation

```bash
npm install medical-report-editor
```

### Component

**MedicalReportEditor.svelte:**

```svelte
<script>
  import { onMount } from 'svelte';
  import 'medical-report-editor';
  
  let editor;
  
  onMount(() => {
    console.log('Editor mounted:', editor);
  });
  
  async function saveReport() {
    const content = editor.getContent();
    
    const response = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    
    console.log('Saved:', await response.json());
  }
  
  async function loadReport() {
    const response = await fetch('/api/reports/123');
    const data = await response.json();
    editor.setContent(data.content);
  }
  
  function clearEditor() {
    if (confirm('Clear the editor?')) {
      editor.clear();
    }
  }
</script>

<div class="container">
  <div class="toolbar">
    <button on:click={saveReport}>Save Report</button>
    <button on:click={loadReport}>Load Report</button>
    <button on:click={clearEditor}>Clear</button>
  </div>
  
  <medical-report-editor 
    bind:this={editor}
    style="width: 100%; height: 800px;"
  />
</div>

<style>
  .container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
  }
  
  .toolbar {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
  }
  
  .toolbar button {
    padding: 8px 16px;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }
</style>
```

---

## .NET Blazor

### Server-Side Blazor

**Pages/MedicalReport.razor:**

```razor
@page "/medical-report"
@inject IJSRuntime JS
@inject HttpClient Http

<div class="container">
    <div class="toolbar">
        <button @onclick="SaveReport">Save Report</button>
        <button @onclick="LoadReport">Load Report</button>
        <button @onclick="ClearEditor">Clear</button>
    </div>
    
    <medical-report-editor id="editor" style="width: 100%; height: 800px;"></medical-report-editor>
</div>

@code {
    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            await JS.InvokeVoidAsync("eval", @"
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/medical-report-editor@1.0.0/dist/medical-report-editor.js';
                document.head.appendChild(script);
            ");
        }
    }
    
    private async Task SaveReport()
    {
        var content = await JS.InvokeAsync<string>(
            "eval", 
            "document.getElementById('editor').getContent()"
        );
        
        var response = await Http.PostAsJsonAsync("/api/reports", new { content });
        
        if (response.IsSuccessStatusCode)
        {
            Console.WriteLine("Report saved successfully");
        }
    }
    
    private async Task LoadReport()
    {
        var report = await Http.GetFromJsonAsync<ReportData>("/api/reports/123");
        
        await JS.InvokeVoidAsync("eval", 
            $"document.getElementById('editor').setContent(`{report.Content}`)");
    }
    
    private async Task ClearEditor()
    {
        var confirmed = await JS.InvokeAsync<bool>("confirm", "Clear the editor?");
        
        if (confirmed)
        {
            await JS.InvokeVoidAsync("eval", 
                "document.getElementById('editor').clear()");
        }
    }
    
    public class ReportData
    {
        public string Content { get; set; }
    }
}
```

---

## WordPress

### Plugin Integration

Create a custom plugin or add to `functions.php`:

```php
<?php
// Enqueue the web component
function enqueue_medical_report_editor() {
    wp_enqueue_script(
        'medical-report-editor',
        'https://cdn.jsdelivr.net/npm/medical-report-editor@1.0.0/dist/medical-report-editor.js',
        array(),
        '1.0.0',
        true
    );
}
add_action('wp_enqueue_scripts', 'enqueue_medical_report_editor');

// Shortcode
function medical_report_editor_shortcode() {
    return '<medical-report-editor style="width: 100%; height: 800px;"></medical-report-editor>';
}
add_shortcode('medical_report_editor', 'medical_report_editor_shortcode');
?>
```

### Usage in WordPress

```
[medical_report_editor]
```

---

## Next.js

### Installation

```bash
npm install medical-report-editor
```

### Component

**components/MedicalReportEditor.tsx:**

```tsx
'use client'; // For Next.js 13+ App Router

import { useRef, useEffect } from 'react';

interface MedicalReportEditor extends HTMLElement {
  getContent(): string;
  setContent(html: string): void;
  clear(): void;
}

export default function MedicalReportEditor() {
  const editorRef = useRef<MedicalReportEditor>(null);
  
  useEffect(() => {
    // Dynamically import the web component
    import('medical-report-editor');
  }, []);
  
  const handleSave = async () => {
    if (editorRef.current) {
      const content = editorRef.current.getContent();
      
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
    }
  };
  
  return (
    <div>
      <button onClick={handleSave}>Save</button>
      <medical-report-editor 
        ref={editorRef}
        style={{ width: '100%', height: '800px' }}
      />
    </div>
  );
}
```

---

## Nuxt.js

### Plugin Setup

**plugins/medical-report-editor.client.js:**

```javascript
export default defineNuxtPlugin(() => {
  if (process.client) {
    import('medical-report-editor');
  }
});
```

### Component

**components/MedicalReportEditor.vue:**

```vue
<template>
  <div>
    <button @click="saveReport">Save</button>
    <medical-report-editor 
      ref="editor"
      style="width: 100%; height: 800px;"
    />
  </div>
</template>

<script setup>
const editor = ref(null);

const saveReport = async () => {
  if (editor.value) {
    const content = editor.value.getContent();
    
    await $fetch('/api/reports', {
      method: 'POST',
      body: { content }
    });
  }
};
</script>
```

---

## Common Issues & Solutions

### Issue: Component not rendering

**Solution:** Ensure the script is loaded before using the component:

```javascript
// Wait for component to be defined
customElements.whenDefined('medical-report-editor').then(() => {
  console.log('Component ready');
});
```

### Issue: TypeScript errors

**Solution:** Add type definitions (see React section above)

### Issue: Styles not applying

**Solution:** The component uses Shadow DOM. Style the container, not internal elements:

```css
medical-report-editor {
  display: block;
  width: 100%;
  height: 800px;
}
```

---

## Need Help?

- GitHub Issues: [Report a bug](https://github.com/yourusername/medical-report-editor/issues)
- Documentation: [Full API Reference](./README.md)
- Examples: See the `demo` folder
