// Epoch Timestamp Converter - Content Script
// Uses utility functions from epoch-utils.js

(function() {
  'use strict';

  // Import utilities (loaded via manifest.json before this script)
  const { isValidEpoch, epochToDate, getRelativeTime, cleanSelectedText } =
    typeof window !== 'undefined' && window.EpochUtils ? window.EpochUtils :
    (typeof require !== 'undefined' ? require('./epoch-utils.js') : {});

  let tooltip = null;

  // Create tooltip element
  function createTooltip() {
    if (tooltip) return tooltip;

    tooltip = document.createElement('div');
    tooltip.id = 'epoch-converter-tooltip';
    tooltip.style.cssText = `
      position: fixed;
      z-index: 2147483647;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: #eee;
      padding: 12px 16px;
      border-radius: 8px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 13px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      max-width: 350px;
      border: 1px solid #0f3460;
    `;
    document.body.appendChild(tooltip);
    return tooltip;
  }

  // Remove tooltip
  function hideTooltip() {
    if (tooltip) {
      tooltip.style.opacity = '0';
    }
  }

  // Show tooltip at position
  function showTooltip(content, x, y) {
    const tip = createTooltip();
    tip.innerHTML = content;
    tip.style.opacity = '1';

    // Position tooltip
    const rect = tip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = x + 10;
    let top = y + 10;

    // Adjust if tooltip goes off screen
    if (left + rect.width > viewportWidth - 20) {
      left = x - rect.width - 10;
    }
    if (top + rect.height > viewportHeight - 20) {
      top = y - rect.height - 10;
    }

    tip.style.left = Math.max(10, left) + 'px';
    tip.style.top = Math.max(10, top) + 'px';
  }

  // Format date for display
  function formatDate(date, epochInfo) {
    const options = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    };

    const localTime = date.toLocaleString(undefined, options);
    const utcTime = date.toUTCString();
    const iso = date.toISOString();
    const relativeTime = getRelativeTime(date);

    return `
      <div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #0f3460;">
        <span style="color: #e94560; font-weight: bold;">⏱️ Epoch Converter</span>
        <span style="color: #888; font-size: 11px; margin-left: 8px;">(${epochInfo.unit})</span>
      </div>
      <div style="margin-bottom: 6px;">
        <span style="color: #0f3460; background: #e94560; padding: 2px 6px; border-radius: 3px; font-size: 11px;">LOCAL</span>
        <span style="margin-left: 8px;">${localTime}</span>
      </div>
      <div style="margin-bottom: 6px;">
        <span style="color: #0f3460; background: #00d9ff; padding: 2px 6px; border-radius: 3px; font-size: 11px;">UTC</span>
        <span style="margin-left: 8px;">${utcTime}</span>
      </div>
      <div style="margin-bottom: 6px;">
        <span style="color: #0f3460; background: #00ff88; padding: 2px 6px; border-radius: 3px; font-size: 11px;">ISO</span>
        <span style="margin-left: 8px;">${iso}</span>
      </div>
      <div>
        <span style="color: #0f3460; background: #ffa500; padding: 2px 6px; border-radius: 3px; font-size: 11px;">REL</span>
        <span style="margin-left: 8px;">${relativeTime}</span>
      </div>
    `;
  }

  // Handle text selection
  function handleSelection(event) {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (!selectedText) {
      hideTooltip();
      return;
    }

    // Clean the selected text (remove commas, spaces, etc.)
    const cleanedText = cleanSelectedText(selectedText);

    // Check if it's a valid epoch
    const epochInfo = isValidEpoch(cleanedText);

    if (epochInfo) {
      const date = epochToDate(epochInfo);

      // Validate the date
      if (date && !isNaN(date.getTime())) {
        const content = formatDate(date, epochInfo);
        showTooltip(content, event.clientX, event.clientY);
      } else {
        hideTooltip();
      }
    } else {
      hideTooltip();
    }
  }

  // Listen for mouseup events (text selection)
  document.addEventListener('mouseup', handleSelection);
  
  // Hide tooltip on scroll or click elsewhere
  document.addEventListener('scroll', hideTooltip, true);
  document.addEventListener('mousedown', function(e) {
    if (tooltip && !tooltip.contains(e.target)) {
      hideTooltip();
    }
  });

  // Also handle keyboard selection (Shift+Arrow keys)
  document.addEventListener('keyup', function(e) {
    if (e.shiftKey) {
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        handleSelection({ clientX: rect.right, clientY: rect.bottom });
      }
    }
  });

  console.log('Epoch Timestamp Converter extension loaded');
})();
