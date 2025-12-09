let selectedPane = document.querySelector('.pane');
let selectedBlock = null;

/* --- Pane selection --- */
document.addEventListener('click', (e) => {
  const pane = e.target.closest('.pane');
  if (pane) {
    if (selectedPane) selectedPane.classList.remove('selected');
    selectedPane = pane;
    selectedPane.classList.add('selected');
  }

  const block = e.target.closest('.block');
  if (block) {
    if (selectedBlock) selectedBlock.classList.remove('selected');
    selectedBlock = block;
    selectedBlock.classList.add('selected');
  } else if (!e.target.closest('.toolbar')) {
    // Click outside a block: unselect block
    if (selectedBlock) selectedBlock.classList.remove('selected');
    selectedBlock = null;
  }
});

/* --- Add blocks from sidebar --- */
document.querySelectorAll('.block-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedPane) return;
    const type = btn.dataset.type;
    const block = createBlock(type);
    selectedPane.querySelector('.blocks-container').appendChild(block);
    if (selectedBlock) selectedBlock.classList.remove('selected');
    selectedBlock = block;
    selectedBlock.classList.add('selected');
  });
});

function displayImage(block, src) {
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
  
  // Add button functionality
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
    setupImageBlock(block);
  });
}

function setupImageBlock(block) {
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
  
  // Handle file upload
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
        displayImage(block, event.target.result);
      };
      reader.readAsDataURL(file);
    }
  });
  
  // Handle URL input
  const urlInput = block.querySelector('.image-url-input');
  const urlBtn = block.querySelector('.image-url-btn');
  
  urlBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const url = urlInput.value.trim();
    if (url) {
      displayImage(block, url);
    }
  });
  
  urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const url = urlInput.value.trim();
      if (url) {
        displayImage(block, url);
      }
    }
  });
  
  // Handle paste event for URLs or images
  urlInput.addEventListener('paste', (e) => {
    setTimeout(() => {
      const url = urlInput.value.trim();
      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        displayImage(block, url);
      }
    }, 10);
  });
  
  // Drag and drop functionality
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
          displayImage(block, event.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  });
}

function addListKeyboardSupport(block) {
  block.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      
      if (e.shiftKey) {
        // Shift+Tab: Outdent (decrease nesting)
        document.execCommand('outdent', false, null);
      } else {
        // Tab: Indent (increase nesting)
        document.execCommand('indent', false, null);
      }
    }
  });
}

function createBlock(type) {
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
    setupImageBlock(block);
  } else if (type === 'ul') {
    block.innerHTML = '<ul><li>Item 1</li><li>Item 2</li></ul>';
    addListKeyboardSupport(block);
  } else if (type === 'ol') {
    block.innerHTML = '<ol><li>Item 1</li><li>Item 2</li></ol>';
    addListKeyboardSupport(block);
  }

  // Add resize handle (except for image blocks which auto-resize)
  if (type !== 'img') {
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'block-resize-handle';
    resizeHandle.contentEditable = 'false';
    block.appendChild(resizeHandle);

    // Block resize logic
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

/* --- Toolbar actions --- */
document.querySelectorAll('.toolbar button[data-cmd]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedBlock) return;
    const cmd = btn.dataset.cmd;
    applyToBlockSelection(() => {
      document.execCommand(cmd, false, null);
    });
  });
});

document.getElementById('colorPicker').addEventListener('input', (e) => {
  if (!selectedBlock) return;
  const color = e.target.value;
  applyToBlockSelection(() => {
    document.execCommand('foreColor', false, color);
  });
});

/* --- Font Size Controls --- */
const fontSizeSelect = document.getElementById('fontSize');
const increaseFontBtn = document.getElementById('increaseFont');
const decreaseFontBtn = document.getElementById('decreaseFont');

function applyFontSize(size) {
  if (!selectedBlock) return;
  
  const selection = window.getSelection();
  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    
    // If nothing is selected, select all content in the block
    if (range.collapsed) {
      range.selectNodeContents(selectedBlock);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    
    // Wrap selection in span with font size
    document.execCommand('fontSize', false, '7'); // Use size 7 as placeholder
    
    // Replace all font tags with the actual size
    const fontElements = selectedBlock.querySelectorAll('font[size="7"]');
    fontElements.forEach(font => {
      const span = document.createElement('span');
      span.style.fontSize = size + 'px';
      span.innerHTML = font.innerHTML;
      font.replaceWith(span);
    });
  }
}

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

function applyToBlockSelection(action) {
  const range = document.createRange();
  range.selectNodeContents(selectedBlock);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  action();
}

/* --- Page Margin Controls --- */
const canvasRoot = document.querySelector('.canvas-root');
const marginInputs = {
  top: document.getElementById('marginTop'),
  right: document.getElementById('marginRight'),
  bottom: document.getElementById('marginBottom'),
  left: document.getElementById('marginLeft')
};

function updateMargins() {
  const top = marginInputs.top.value;
  const right = marginInputs.right.value;
  const bottom = marginInputs.bottom.value;
  const left = marginInputs.left.value;
  
  // Convert mm to pixels (1mm ≈ 3.78px at 96 DPI)
  const topPx = Math.round(top * 3.78);
  const rightPx = Math.round(right * 3.78);
  const bottomPx = Math.round(bottom * 3.78);
  const leftPx = Math.round(left * 3.78);
  
  canvasRoot.style.padding = `${topPx}px ${rightPx}px ${bottomPx}px ${leftPx}px`;
}

// Add event listeners to all margin inputs
Object.values(marginInputs).forEach(input => {
  input.addEventListener('input', updateMargins);
});

/* --- Context Menu --- */
const contextMenu = document.getElementById('contextMenu');
let contextTarget = null;

// Right-click handler
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  
  const block = e.target.closest('.block');
  const pane = e.target.closest('.pane');
  
  if (block) {
    // Show context menu for block
    contextTarget = { type: 'block', element: block };
    showContextMenu(e.clientX, e.clientY, ['remove-block']);
  } else if (pane) {
    // Show context menu for pane
    contextTarget = { type: 'pane', element: pane };
    showContextMenu(e.clientX, e.clientY, ['split-vertical', 'split-horizontal', 'remove-pane']);
  }
});

function showContextMenu(x, y, visibleItems) {
  // Hide all items first
  document.querySelectorAll('.context-menu-item').forEach(item => {
    item.style.display = 'none';
  });
  
  // Show only relevant items
  visibleItems.forEach(action => {
    const item = document.querySelector(`[data-action="${action}"]`);
    if (item) item.style.display = 'block';
  });

  // Show divider only if we have both pane and block options visible
  const divider = document.querySelector('.context-menu-divider');
  divider.style.display = 'none';

  contextMenu.style.left = x + 'px';
  contextMenu.style.top = y + 'px';
  contextMenu.classList.add('show');
}

// Hide context menu on click
document.addEventListener('click', () => {
  contextMenu.classList.remove('show');
});

// Context menu actions
document.querySelectorAll('.context-menu-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.stopPropagation();
    const action = item.dataset.action;
    
    if (!contextTarget) return;
    
    if (action === 'split-vertical' && contextTarget.type === 'pane') {
      splitPane(contextTarget.element, 'vertical');
    } else if (action === 'split-horizontal' && contextTarget.type === 'pane') {
      splitPane(contextTarget.element, 'horizontal');
    } else if (action === 'remove-pane' && contextTarget.type === 'pane') {
      removePane(contextTarget.element);
    } else if (action === 'remove-block' && contextTarget.type === 'block') {
      contextTarget.element.remove();
      if (selectedBlock === contextTarget.element) {
        selectedBlock = null;
      }
    }
    
    contextMenu.classList.remove('show');
    contextTarget = null;
  });
});

function splitPane(pane, direction) {
  const parent = pane.parentElement;
  
  // Preserve the current pane's flex value before replacing it
  const currentFlex = pane.style.flex || '1 1 0';
  
  const container = document.createElement('div');
  container.className = 'split-container ' +
    (direction === 'vertical' ? 'split-vertical' : 'split-horizontal');
  
  // Apply the preserved flex to the container so it takes the same space
  container.style.flex = currentFlex;

  // Create new pane instead of cloning to avoid event listener issues
  const newPane = document.createElement('div');
  newPane.className = 'pane';
  const blocksContainer = document.createElement('div');
  blocksContainer.className = 'blocks-container';
  newPane.appendChild(blocksContainer);

  pane.replaceWith(container);
  container.appendChild(pane);
  container.appendChild(newPane);

  addResizer(container, direction);
}

function removePane(pane) {
  const parent = pane.parentElement;
  
  // If this is the only pane in root, don't remove
  if (parent.id === 'rootSplit' && parent.querySelectorAll('.pane').length === 1) {
    alert('Cannot remove the last pane');
    return;
  }
  
  // Get all direct children that are panes or split-containers
  const siblings = Array.from(parent.children).filter(c => 
    c.classList.contains('pane') || c.classList.contains('split-container')
  );
  
  if (siblings.length === 2) {
    // Find the sibling (the other pane or container)
    const sibling = siblings.find(s => s !== pane);
    
    if (sibling) {
      // Preserve the parent's flex value and apply it to the sibling
      // so it takes the full space that the parent container was occupying
      const parentFlex = parent.style.flex;
      if (parentFlex) {
        sibling.style.flex = parentFlex;
      }
      
      // Replace the parent container with the sibling
      parent.replaceWith(sibling);
      
      // Update selected pane if needed
      if (selectedPane === pane) {
        selectedPane = sibling.classList.contains('pane') ? sibling : sibling.querySelector('.pane');
        if (selectedPane) selectedPane.classList.add('selected');
      }
    }
  } else {
    // Just remove this pane
    pane.remove();
    if (selectedPane === pane) {
      selectedPane = document.querySelector('.pane');
      if (selectedPane) selectedPane.classList.add('selected');
    }
  }
}

function addResizer(container, direction) {
  // Avoid multiple resizers
  if (container.querySelector(':scope > .resizer')) return;
  const resizer = document.createElement('div');
  resizer.className = 'resizer';
  container.appendChild(resizer);

  // Get direct children that are panes or split-containers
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
    
    // Recalculate container size on each move to handle dynamic resizing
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
