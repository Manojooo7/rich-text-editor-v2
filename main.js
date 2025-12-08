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
  block.innerHTML = `
    <div class="image-container">
      <img src="${src}" alt="Image" class="block-image" />
      <button class="image-change-btn">Change Image</button>
    </div>
  `;
  
  // Add change image button functionality
  const changeBtn = block.querySelector('.image-change-btn');
  changeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const newUrl = prompt('Enter new image URL:');
    if (newUrl) {
      block.querySelector('.block-image').src = newUrl;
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
    block.innerHTML = `
      <div class="image-placeholder">
        <input type="file" accept="image/*" class="image-file-input" style="display:none;" />
        <button class="image-upload-btn">Upload Image</button>
        <span style="margin: 0 8px;">or</span>
        <input type="text" placeholder="Paste image URL" class="image-url-input" />
        <button class="image-url-btn">Load</button>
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
  } else if (type === 'ul') {
    block.innerHTML = '<ul><li>Item 1</li><li>Item 2</li></ul>';
  } else if (type === 'ol') {
    block.innerHTML = '<ol><li>Item 1</li><li>Item 2</li></ol>';
  }

  // Add resize handle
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

function applyToBlockSelection(action) {
  const range = document.createRange();
  range.selectNodeContents(selectedBlock);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  action();
}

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
  const container = document.createElement('div');
  container.className = 'split-container ' +
    (direction === 'vertical' ? 'split-vertical' : 'split-horizontal');

  const paneClone = pane.cloneNode(true);
  paneClone.classList.remove('selected');

  pane.replaceWith(container);
  container.appendChild(pane);
  container.appendChild(paneClone);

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
    if (direction === 'vertical') {
      resizer.style.left = '50%';
    } else {
      resizer.style.top = '50%';
    }
  }

  let isDragging = false;
  let startPos, startSizes;
  
  resizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    isDragging = true;
    
    const children = getChildren();
    if (children.length !== 2) return;
    
    const rect = container.getBoundingClientRect();
    startPos = direction === 'vertical' ? e.clientX : e.clientY;
    startSizes = [
      direction === 'vertical' ? children[0].offsetWidth : children[0].offsetHeight,
      direction === 'vertical' ? children[1].offsetWidth : children[1].offsetHeight
    ];
    
    document.body.style.cursor = direction === 'vertical' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
  });

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const children = getChildren();
    if (children.length !== 2) return;
    
    const rect = container.getBoundingClientRect();
    const currentPos = direction === 'vertical' ? e.clientX : e.clientY;
    const delta = currentPos - startPos;
    
    const totalSize = direction === 'vertical' ? rect.width : rect.height;
    const newSize1 = startSizes[0] + delta;
    const newSize2 = startSizes[1] - delta;
    
    // Minimum size of 30px for each pane
    if (newSize1 >= 30 && newSize2 >= 30) {
      const ratio1 = newSize1 / totalSize;
      const ratio2 = newSize2 / totalSize;
      
      children[0].style.flex = `0 0 ${newSize1}px`;
      children[1].style.flex = `0 0 ${newSize2}px`;
      
      if (direction === 'vertical') {
        resizer.style.left = `${newSize1}px`;
      } else {
        resizer.style.top = `${newSize1}px`;
      }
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
