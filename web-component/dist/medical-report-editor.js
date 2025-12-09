/**
 * Medical Report Editor - Web Component
 * A rich text editor for creating medical reports with A4 page layout
 * @version 1.0.0
 * @license MIT
 */

class MedicalReportEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.selectedPane = null;
    this.selectedBlock = null;
    this.contextTarget = null;
  }

  connectedCallback() {
    this.render();
    this.initializeEditor();
  }

  disconnectedCallback() {
    // Cleanup if needed
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${this.getStyles()}</style>
      ${this.getTemplate()}
    `;
  }

  getStyles() {
    return `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      
      :host {
        display: block;
        font-family: sans-serif;
        width: 100%;
        height: 100%;
        background: #f3f4f6;
        overflow: hidden;
      }

      .editor-container {
        display: flex;
        height: 100%;
        width: 100%;
      }

      /* Sidebar */
      .sidebar {
        width: 220px;
        background: #111827;
        color: #e5e7eb;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        flex-shrink: 0;
      }
      .sidebar h2 { font-size: 16px; margin-bottom: 8px; }
      .block-btn {
        padding: 8px 10px;
        border-radius: 6px;
        background: #fff;
        border: 1px solid #374151;
        font-size: 14px;
        cursor: pointer;
        text-align: left;
      }
      .block-btn:hover { background: #f3f4f6; }

      /* Main area */
      .main {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 12px;
        gap: 8px;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
      }

      /* Toolbar */
      .toolbar {
        display: flex;
        gap: 8px;
        padding: 8px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        align-items: center;
        flex-wrap: wrap;
      }
      .toolbar button, .toolbar input[type="color"], .toolbar input[type="number"], .toolbar select {
        border-radius: 4px;
        border: 1px solid #d1d5db;
        background: #f9fafb;
        padding: 4px 8px;
        cursor: pointer;
        font-size: 13px;
      }
      .toolbar select {
        padding: 4px 6px;
      }
      .toolbar button.active {
        background: #2563eb;
        color: white;
        border-color: #2563eb;
      }
      .toolbar-divider {
        width: 1px;
        height: 24px;
        background: #d1d5db;
        margin: 0 4px;
      }

      /* Canvas */
      .canvas-wrapper {
        flex: 1;
        background: #e5e7eb;
        padding: 20px;
        border-radius: 8px;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        min-height: 0;
        min-width: 0;
        overflow: auto;
      }
      .canvas-root {
        width: 794px;
        min-height: 1123px;
        background: white;
        border-radius: 0;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        display: flex;
        flex-direction: column;
        padding: 37.5px;
      }

      .split-container {
        display: flex;
        flex: 1 1 auto;
        position: relative;
        min-height: 0;
        min-width: 0;
        overflow: hidden;
      }

      .split-vertical { flex-direction: row; }
      .split-horizontal { flex-direction: column; }

      .pane {
        flex: 1 1 auto;
        border: none;
        position: relative;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-height: 0;
        min-width: 0;
        overflow: auto;
        box-sizing: border-box;
        background: white;
      }

      .pane.selected {
        box-shadow: inset 0 0 0 2px #2563eb;
      }

      /* Context Menu */
      .context-menu {
        position: fixed;
        background: white;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        padding: 4px 0;
        z-index: 1000;
        min-width: 160px;
        display: none;
      }
      .context-menu.show {
        display: block;
      }
      .context-menu-item {
        padding: 8px 12px;
        cursor: pointer;
        font-size: 13px;
        color: #374151;
      }
      .context-menu-item:hover {
        background: #f3f4f6;
      }
      .context-menu-divider {
        height: 1px;
        background: #e5e7eb;
        margin: 4px 0;
      }

      .blocks-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 0;
      }

      .blocks-container:has(.image-block) {
        padding: 0;
        gap: 0;
      }

      .block {
        padding: 8px 12px;
        cursor: text;
        position: relative;
        min-height: 40px;
        line-height: 1.6;
        font-size: 14px;
      }

      /* List Styles */
      .block ul,
      .block ol {
        margin: 0;
        padding-left: 24px;
      }

      .block ul {
        list-style-type: disc;
      }

      .block ol {
        list-style-type: decimal;
      }

      .block li {
        margin: 4px 0;
        padding-left: 4px;
      }

      .block ul ul {
        list-style-type: circle;
        margin-top: 4px;
      }

      .block ul ul ul {
        list-style-type: square;
      }

      .block ol ol {
        list-style-type: lower-alpha;
        margin-top: 4px;
      }

      .block ol ol ol {
        list-style-type: lower-roman;
      }

      .block.image-block {
        padding: 0;
        margin: 0;
        flex: 1 1 0;
        min-height: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        border: 2px dashed #d1d5db;
        background: #f9fafb;
        display: flex;
        flex-direction: column;
      }

      .block.image-block.drag-over {
        border-color: #2563eb;
        background: #eff6ff;
      }

      .block.image-block.has-image {
        border: none;
        padding: 0;
        margin: 0;
        border-radius: 0;
      }

      .block.image-block.has-image.selected {
        border: none;
        background: transparent;
        box-shadow: inset 0 0 0 3px #2563eb;
      }

      .block.selected {
        border-style: solid;
        border-color: #2563eb;
        background: #eff6ff;
      }
      .block[contenteditable="true"]:focus {
        outline: none;
      }
      .block-resize-handle {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 16px;
        height: 16px;
        cursor: nwse-resize;
        background: linear-gradient(135deg, transparent 50%, #9ca3af 50%);
        border-bottom-right-radius: 4px;
        z-index: 10;
        pointer-events: auto;
      }
      .block.selected .block-resize-handle {
        background: linear-gradient(135deg, transparent 50%, #2563eb 50%);
      }
      .block-resize-handle:hover {
        background: linear-gradient(135deg, transparent 50%, #6b7280 50%);
      }

      /* Image Block */
      .image-placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        gap: 8px;
        flex-wrap: wrap;
        width: 100%;
        flex: 1;
        min-height: 150px;
      }

      .image-upload-btn,
      .image-url-btn,
      .image-change-btn {
        padding: 6px 12px;
        background: #2563eb;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 13px;
      }

      .image-upload-btn:hover,
      .image-url-btn:hover,
      .image-change-btn:hover {
        background: #1d4ed8;
      }

      .image-url-input {
        padding: 6px 10px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        font-size: 13px;
        min-width: 200px;
      }

      .image-container {
        position: relative;
        width: 100%;
        height: 100%;
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        background: #fff;
      }

      .block-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center center;
        display: block;
      }

      .image-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0, 0, 0, 0.7);
        padding: 12px;
        display: flex;
        gap: 8px;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.2s;
      }

      .image-container:hover .image-overlay {
        opacity: 1;
      }

      /* Resizer */
      .resizer {
        position: absolute;
        background: #e5e7eb;
        z-index: 100;
        transition: background 0.2s;
      }
      .resizer:hover {
        background: #2563eb;
      }
      .split-vertical > .resizer {
        width: 2px;
        cursor: col-resize;
        top: 0;
        bottom: 0;
      }
      .split-horizontal > .resizer {
        height: 2px;
        cursor: row-resize;
        left: 0;
        right: 0;
      }
    `;
  }

  getTemplate() {
    return `
      <div class="editor-container">
        <div class="sidebar">
          <h2>Blocks</h2>
          <button class="block-btn" data-type="h1">Header</button>
          <button class="block-btn" data-type="p">Text</button>
          <button class="block-btn" data-type="img">Image</button>
          <button class="block-btn" data-type="ul">Bullet List</button>
          <button class="block-btn" data-type="ol">Numbered List</button>
          <small style="margin-top:12px;color:#9ca3af;">
            Click a pane, then click a block to insert.
          </small>
        </div>

        <div class="main">
          <div class="toolbar">
            <span style="font-size:13px;color:#6b7280;">Text tools</span>
            <button data-cmd="bold"><b>B</b></button>
            <button data-cmd="italic"><i>I</i></button>
            <button data-cmd="underline"><u>U</u></button>
            <button data-cmd="justifyLeft">L</button>
            <button data-cmd="justifyCenter">C</button>
            <button data-cmd="justifyRight">R</button>
            <label style="font-size:13px;color:#6b7280;">Size</label>
            <button id="decreaseFont" title="Decrease font size">-</button>
            <select id="fontSize" style="width:70px;">
              <option value="10">10px</option>
              <option value="12">12px</option>
              <option value="14" selected>14px</option>
              <option value="16">16px</option>
              <option value="18">18px</option>
              <option value="20">20px</option>
              <option value="24">24px</option>
              <option value="28">28px</option>
              <option value="32">32px</option>
              <option value="36">36px</option>
              <option value="48">48px</option>
            </select>
            <button id="increaseFont" title="Increase font size">+</button>
            <label style="font-size:13px;color:#6b7280;">Color</label>
            <input type="color" id="colorPicker" />
            <div class="toolbar-divider"></div>
            <span style="font-size:13px;color:#6b7280;">Page Margins (mm)</span>
            <label style="font-size:12px;color:#6b7280;">Top</label>
            <input type="number" id="marginTop" value="10" min="0" max="50" style="width:50px;" />
            <label style="font-size:12px;color:#6b7280;">Right</label>
            <input type="number" id="marginRight" value="10" min="0" max="50" style="width:50px;" />
            <label style="font-size:12px;color:#6b7280;">Bottom</label>
            <input type="number" id="marginBottom" value="10" min="0" max="50" style="width:50px;" />
            <label style="font-size:12px;color:#6b7280;">Left</label>
            <input type="number" id="marginLeft" value="10" min="0" max="50" style="width:50px;" />
          </div>

          <div class="canvas-wrapper">
            <div class="canvas-root">
              <div class="split-container split-vertical" id="rootSplit">
                <div class="pane selected">
                  <div class="blocks-container"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="context-menu" id="contextMenu">
          <div class="context-menu-item" data-action="split-vertical">Split Vertically</div>
          <div class="context-menu-item" data-action="split-horizontal">Split Horizontally</div>
          <div class="context-menu-divider"></div>
          <div class="context-menu-item" data-action="remove-pane" style="color: #dc2626;">Remove Pane</div>
          <div class="context-menu-divider"></div>
          <div class="context-menu-item" data-action="remove-block" style="color: #dc2626;">Remove Block</div>
        </div>
      </div>
    `;
  }

  initializeEditor() {
    const root = this.shadowRoot;
    this.selectedPane = root.querySelector('.pane');
    
    // Pane and block selection
    root.addEventListener('click', (e) => {
      const pane = e.target.closest('.pane');
      if (pane) {
        if (this.selectedPane) this.selectedPane.classList.remove('selected');
        this.selectedPane = pane;
        this.selectedPane.classList.add('selected');
      }

      const block = e.target.closest('.block');
      if (block) {
        if (this.selectedBlock) this.selectedBlock.classList.remove('selected');
        this.selectedBlock = block;
        this.selectedBlock.classList.add('selected');
      } else if (!e.target.closest('.toolbar')) {
        if (this.selectedBlock) this.selectedBlock.classList.remove('selected');
        this.selectedBlock = null;
      }
    });

    // Add blocks from sidebar
    root.querySelectorAll('.block-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!this.selectedPane) return;
        const type = btn.dataset.type;
        const block = this.createBlock(type);
        this.selectedPane.querySelector('.blocks-container').appendChild(block);
        if (this.selectedBlock) this.selectedBlock.classList.remove('selected');
        this.selectedBlock = block;
        this.selectedBlock.classList.add('selected');
      });
    });

    // Toolbar actions
    root.querySelectorAll('.toolbar button[data-cmd]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!this.selectedBlock) return;
        const cmd = btn.dataset.cmd;
        this.applyToBlockSelection(() => {
          document.execCommand(cmd, false, null);
        });
      });
    });

    // Color picker
    root.getElementById('colorPicker').addEventListener('input', (e) => {
      if (!this.selectedBlock) return;
      const color = e.target.value;
      this.applyToBlockSelection(() => {
        document.execCommand('foreColor', false, color);
      });
    });

    // Font size controls
    this.initFontSizeControls(root);

    // Margin controls
    this.initMarginControls(root);

    // Context menu
    this.initContextMenu(root);
  }

  initFontSizeControls(root) {
    const fontSizeSelect = root.getElementById('fontSize');
    const increaseFontBtn = root.getElementById('increaseFont');
    const decreaseFontBtn = root.getElementById('decreaseFont');

    const applyFontSize = (size) => {
      if (!this.selectedBlock) return;
      
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        
        if (range.collapsed) {
          range.selectNodeContents(this.selectedBlock);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        
        document.execCommand('fontSize', false, '7');
        
        const fontElements = this.selectedBlock.querySelectorAll('font[size="7"]');
        fontElements.forEach(font => {
          const span = document.createElement('span');
          span.style.fontSize = size + 'px';
          span.innerHTML = font.innerHTML;
          font.replaceWith(span);
        });
      }
    };

    fontSizeSelect.addEventListener('change', (e) => {
      const size = parseInt(e.target.value);
      applyFontSize(size);
    });

    increaseFontBtn.addEventListener('click', () => {
      const currentIndex = fontSizeSelect.selectedIndex;
      if (currentIndex < fontSizeSelect.options.length - 1) {
        fontSizeSelect.selectedIndex = currentIndex + 1;
        const size = parseInt(fontSizeSelect.value);
        applyFontSize(size);
      }
    });

    decreaseFontBtn.addEventListener('click', () => {
      const currentIndex = fontSizeSelect.selectedIndex;
      if (currentIndex > 0) {
        fontSizeSelect.selectedIndex = currentIndex - 1;
        const size = parseInt(fontSizeSelect.value);
        applyFontSize(size);
      }
    });
  }

  initMarginControls(root) {
    const canvasRoot = root.querySelector('.canvas-root');
    const marginInputs = {
      top: root.getElementById('marginTop'),
      right: root.getElementById('marginRight'),
      bottom: root.getElementById('marginBottom'),
      left: root.getElementById('marginLeft')
    };

    const updateMargins = () => {
      const top = marginInputs.top.value;
      const right = marginInputs.right.value;
      const bottom = marginInputs.bottom.value;
      const left = marginInputs.left.value;
      
      const topPx = Math.round(top * 3.78);
      const rightPx = Math.round(right * 3.78);
      const bottomPx = Math.round(bottom * 3.78);
      const leftPx = Math.round(left * 3.78);
      
      canvasRoot.style.padding = `${topPx}px ${rightPx}px ${bottomPx}px ${leftPx}px`;
    };

    Object.values(marginInputs).forEach(input => {
      input.addEventListener('input', updateMargins);
    });
  }

  initContextMenu(root) {
    const contextMenu = root.getElementById('contextMenu');

    root.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      
      const block = e.target.closest('.block');
      const pane = e.target.closest('.pane');
      
      if (block) {
        this.contextTarget = { type: 'block', element: block };
        this.showContextMenu(e.clientX, e.clientY, ['remove-block'], root);
      } else if (pane) {
        this.contextTarget = { type: 'pane', element: pane };
        this.showContextMenu(e.clientX, e.clientY, ['split-vertical', 'split-horizontal', 'remove-pane'], root);
      }
    });

    root.addEventListener('click', () => {
      contextMenu.classList.remove('show');
    });

    root.querySelectorAll('.context-menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = item.dataset.action;
        
        if (!this.contextTarget) return;
        
        if (action === 'split-vertical' && this.contextTarget.type === 'pane') {
          this.splitPane(this.contextTarget.element, 'vertical');
        } else if (action === 'split-horizontal' && this.contextTarget.type === 'pane') {
          this.splitPane(this.contextTarget.element, 'horizontal');
        } else if (action === 'remove-pane' && this.contextTarget.type === 'pane') {
          this.removePane(this.contextTarget.element);
        } else if (action === 'remove-block' && this.contextTarget.type === 'block') {
          this.contextTarget.element.remove();
          if (this.selectedBlock === this.contextTarget.element) {
            this.selectedBlock = null;
          }
        }
        
        contextMenu.classList.remove('show');
        this.contextTarget = null;
      });
    });
  }

  showContextMenu(x, y, visibleItems, root) {
    const contextMenu = root.getElementById('contextMenu');
    
    root.querySelectorAll('.context-menu-item').forEach(item => {
      item.style.display = 'none';
    });
    
    visibleItems.forEach(action => {
      const item = root.querySelector(`[data-action="${action}"]`);
      if (item) item.style.display = 'block';
    });

    contextMenu.style.left = x + 'px';
    contextMenu.style.top = y + 'px';
    contextMenu.classList.add('show');
  }

  displayImage(block, src) {
    block.classList.add('has-image');
    block.innerHTML = `
      <div class="image-container">
        <img src="${src}" alt="Image" class="block-image" />
        <div class="image-overlay">
          <button class="image-change-btn" data-action="change">Change</button>
          <button class="image-change-btn" data-action="remove">Remove</button>
        </div>
      </div>
    `;
    
    const changeBtn = block.querySelector('[data-action="change"]');
    const removeBtn = block.querySelector('[data-action="remove"]');
    
    changeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (event) => {
            block.querySelector('.block-image').src = event.target.result;
          };
          reader.readAsDataURL(file);
        }
      };
      fileInput.click();
    });
    
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      block.classList.remove('has-image');
      this.setupImageBlock(block);
    });
  }

  setupImageBlock(block) {
    block.innerHTML = `
      <div class="image-placeholder">
        <input type="file" accept="image/*" class="image-file-input" style="display:none;" />
        <button class="image-upload-btn">Upload Image</button>
        <span style="margin: 0 8px;">or</span>
        <input type="text" placeholder="Paste image URL" class="image-url-input" />
        <button class="image-url-btn">Load</button>
        <div style="width: 100%; text-align: center; margin-top: 8px; color: #6b7280; font-size: 12px;">
          Or drag & drop an image here
        </div>
      </div>
    `;
    
    const fileInput = block.querySelector('.image-file-input');
    const uploadBtn = block.querySelector('.image-upload-btn');
    uploadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });
    
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          this.displayImage(block, event.target.result);
        };
        reader.readAsDataURL(file);
      }
    });
    
    const urlInput = block.querySelector('.image-url-input');
    const urlBtn = block.querySelector('.image-url-btn');
    
    urlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const url = urlInput.value.trim();
      if (url) {
        this.displayImage(block, url);
      }
    });
    
    urlInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const url = urlInput.value.trim();
        if (url) {
          this.displayImage(block, url);
        }
      }
    });
    
    urlInput.addEventListener('paste', (e) => {
      setTimeout(() => {
        const url = urlInput.value.trim();
        if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
          this.displayImage(block, url);
        }
      }, 10);
    });
    
    block.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      block.classList.add('drag-over');
    });
    
    block.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      block.classList.remove('drag-over');
    });
    
    block.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      block.classList.remove('drag-over');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (event) => {
            this.displayImage(block, event.target.result);
          };
          reader.readAsDataURL(file);
        }
      }
    });
  }

  addListKeyboardSupport(block) {
    block.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        
        if (e.shiftKey) {
          document.execCommand('outdent', false, null);
        } else {
          document.execCommand('indent', false, null);
        }
      }
    });
  }

  createBlock(type) {
    const block = document.createElement('div');
    block.className = 'block';
    block.contentEditable = 'true';

    if (type === 'h1') {
      block.innerHTML = '<h1 contenteditable="true">Header</h1>';
    } else if (type === 'p') {
      block.textContent = 'Sample text...';
    } else if (type === 'img') {
      block.contentEditable = 'false';
      block.classList.add('image-block');
      this.setupImageBlock(block);
    } else if (type === 'ul') {
      block.innerHTML = '<ul><li>Item 1</li><li>Item 2</li></ul>';
      this.addListKeyboardSupport(block);
    } else if (type === 'ol') {
      block.innerHTML = '<ol><li>Item 1</li><li>Item 2</li></ol>';
      this.addListKeyboardSupport(block);
    }

    if (type !== 'img') {
      const resizeHandle = document.createElement('div');
      resizeHandle.className = 'block-resize-handle';
      resizeHandle.contentEditable = 'false';
      block.appendChild(resizeHandle);

      let isResizing = false;
      let startY, startHeight;

      resizeHandle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isResizing = true;
        startY = e.clientY;
        startHeight = block.offsetHeight;
        block.style.resize = 'none';
        document.body.style.userSelect = 'none';
      });

      const handleMouseMove = (e) => {
        if (!isResizing) return;
        const deltaY = e.clientY - startY;
        const newHeight = Math.max(40, startHeight + deltaY);
        block.style.height = newHeight + 'px';
      };

      const handleMouseUp = () => {
        if (isResizing) {
          isResizing = false;
          block.style.resize = 'vertical';
          document.body.style.userSelect = '';
        }
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return block;
  }

  applyToBlockSelection(action) {
    const range = document.createRange();
    range.selectNodeContents(this.selectedBlock);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    action();
  }

  splitPane(pane, direction) {
    const parent = pane.parentElement;
    const currentFlex = pane.style.flex || '1 1 0';
    
    const container = document.createElement('div');
    container.className = 'split-container ' +
      (direction === 'vertical' ? 'split-vertical' : 'split-horizontal');
    
    container.style.flex = currentFlex;

    const newPane = document.createElement('div');
    newPane.className = 'pane';
    const blocksContainer = document.createElement('div');
    blocksContainer.className = 'blocks-container';
    newPane.appendChild(blocksContainer);

    pane.replaceWith(container);
    container.appendChild(pane);
    container.appendChild(newPane);

    this.addResizer(container, direction);
  }

  removePane(pane) {
    const parent = pane.parentElement;
    const root = this.shadowRoot;
    
    if (parent.id === 'rootSplit' && parent.querySelectorAll('.pane').length === 1) {
      alert('Cannot remove the last pane');
      return;
    }
    
    const siblings = Array.from(parent.children).filter(c => 
      c.classList.contains('pane') || c.classList.contains('split-container')
    );
    
    if (siblings.length === 2) {
      const sibling = siblings.find(s => s !== pane);
      
      if (sibling) {
        const parentFlex = parent.style.flex;
        if (parentFlex) {
          sibling.style.flex = parentFlex;
        }
        
        parent.replaceWith(sibling);
        
        if (this.selectedPane === pane) {
          this.selectedPane = sibling.classList.contains('pane') ? sibling : sibling.querySelector('.pane');
          if (this.selectedPane) this.selectedPane.classList.add('selected');
        }
      }
    } else {
      pane.remove();
      if (this.selectedPane === pane) {
        this.selectedPane = root.querySelector('.pane');
        if (this.selectedPane) this.selectedPane.classList.add('selected');
      }
    }
  }

  addResizer(container, direction) {
    if (container.querySelector(':scope > .resizer')) return;
    const resizer = document.createElement('div');
    resizer.className = 'resizer';
    container.appendChild(resizer);

    const getChildren = () => Array.from(container.children).filter(c => 
      c.classList.contains('pane') || c.classList.contains('split-container')
    );

    const children = getChildren();
    if (children.length === 2) {
      children[0].style.flex = '1 1 0';
      children[1].style.flex = '1 1 0';

      if (direction === 'vertical') {
        resizer.style.left = '50%';
      } else {
        resizer.style.top = '50%';
      }
    }

    let isDragging = false;
    
    resizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      isDragging = true;
      
      const children = getChildren();
      if (children.length !== 2) return;
      
      document.body.style.cursor = direction === 'vertical' ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';
    });

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      e.preventDefault();
      
      const children = getChildren();
      if (children.length !== 2) return;
      
      const rect = container.getBoundingClientRect();
      const currentSize = direction === 'vertical' ? rect.width : rect.height;
      const currentPos = direction === 'vertical' ? e.clientX - rect.left : e.clientY - rect.top;
      
      let percentage = currentPos / currentSize;
      percentage = Math.max(0.1, Math.min(0.9, percentage));

      const flex1 = percentage;
      const flex2 = 1 - percentage;
      children[0].style.flex = `${flex1} 1 0`;
      children[1].style.flex = `${flex2} 1 0`;
      
      if (direction === 'vertical') {
        resizer.style.left = `${percentage * 100}%`;
      } else {
        resizer.style.top = `${percentage * 100}%`;
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        isDragging = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }

  // Public API Methods
  getContent() {
    return this.shadowRoot.querySelector('.canvas-root').innerHTML;
  }

  setContent(html) {
    this.shadowRoot.querySelector('.canvas-root').innerHTML = html;
  }

  clear() {
    const root = this.shadowRoot.querySelector('#rootSplit');
    root.innerHTML = '<div class="pane selected"><div class="blocks-container"></div></div>';
    this.selectedPane = root.querySelector('.pane');
    this.selectedBlock = null;
  }

  exportToJSON() {
    return {
      content: this.getContent(),
      timestamp: new Date().toISOString()
    };
  }
}

// Register the custom element
customElements.define('medical-report-editor', MedicalReportEditor);
