<script>
  import { createEventDispatcher } from 'svelte';
  import { X, Copy, Download, Share2, Twitter, Facebook, WhatsApp } from 'lucide-svelte';
  import { formatForCopy } from '../lib/utils/copy-formatters.js';
  
  const dispatch = createEventDispatcher();
  
  export let selectedAyah = null;
  export let selectedWords = [];
  
  let shareFormat = 'text'; // 'text', 'html', 'markdown', 'image'
  let includeTranslation = true;
  let includeReference = true;
  let customText = '';
  let copiedMessage = '';
  
  $: formattedText = selectedAyah ? formatForCopy(selectedAyah, selectedWords, shareFormat, {
    includeTranslation,
    includeReference,
    customText
  }) : '';
  
  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(formattedText);
      copiedMessage = 'Copied to clipboard!';
      setTimeout(() => copiedMessage = '', 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }
  
  function downloadText() {
    const blob = new Blob([formattedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quran-ayah-${selectedAyah?.surah}-${selectedAyah?.ayah}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  function shareOnSocial(platform) {
    const text = encodeURIComponent(formattedText);
    const url = encodeURIComponent(window.location.href);
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`
    };
    
    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  }
  
  function closeDialog() {
    dispatch('close');
  }
</script>

<!-- Backdrop -->
<div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" on:click={closeDialog}>
  <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" on:click|stopPropagation>
    <!-- Header -->
    <div class="flex items-center justify-between p-6 border-b border-gray-200">
      <h2 class="text-xl font-semibold text-gray-900">Share Ayah</h2>
      <button
        on:click={closeDialog}
        class="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X class="w-6 h-6" />
      </button>
    </div>
    
    <!-- Content -->
    <div class="p-6 space-y-6">
      {#if selectedAyah}
        <!-- Format Options -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-3">Format Options</h3>
          <div class="grid grid-cols-2 gap-3">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                bind:group={shareFormat}
                value="text"
                class="text-quran-600"
              />
              <span class="text-sm">Plain Text</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                bind:group={shareFormat}
                value="html"
                class="text-quran-600"
              />
              <span class="text-sm">HTML</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                bind:group={shareFormat}
                value="markdown"
                class="text-quran-600"
              />
              <span class="text-sm">Markdown</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                bind:group={shareFormat}
                value="image"
                class="text-quran-600"
              />
              <span class="text-sm">Image</span>
            </label>
          </div>
        </div>
        
        <!-- Include Options -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-3">Include Options</h3>
          <div class="space-y-2">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                bind:checked={includeTranslation}
                class="text-quran-600"
              />
              <span class="text-sm">Include Translation</span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                bind:checked={includeReference}
                class="text-quran-600"
              />
              <span class="text-sm">Include Reference (Surah:Ayah)</span>
            </label>
          </div>
        </div>
        
        <!-- Custom Text -->
        <div>
          <label for="customText" class="block text-sm font-medium text-gray-700 mb-2">
            Custom Text (optional)
          </label>
          <textarea
            id="customText"
            bind:value={customText}
            placeholder="Add your own message or commentary..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-quran-500 resize-none"
            rows="3"
          ></textarea>
        </div>
        
        <!-- Preview -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-3">Preview</h3>
          <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <pre class="text-sm text-gray-700 whitespace-pre-wrap font-mono">{formattedText}</pre>
          </div>
        </div>
        
        <!-- Action Buttons -->
        <div class="flex flex-wrap gap-3">
          <button
            on:click={copyToClipboard}
            class="flex items-center gap-2 px-4 py-2 bg-quran-600 text-white rounded-lg hover:bg-quran-700 transition-colors"
          >
            <Copy class="w-4 h-4" />
            Copy
          </button>
          
          <button
            on:click={downloadText}
            class="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download class="w-4 h-4" />
            Download
          </button>
          
          <button
            on:click={() => shareOnSocial('twitter')}
            class="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Twitter class="w-4 h-4" />
            Twitter
          </button>
          
          <button
            on:click={() => shareOnSocial('facebook')}
            class="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
          >
            <Facebook class="w-4 h-4" />
            Facebook
          </button>
          
          <button
            on:click={() => shareOnSocial('whatsapp')}
            class="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <WhatsApp class="w-4 h-4" />
            WhatsApp
          </button>
        </div>
        
        {#if copiedMessage}
          <div class="text-center text-green-600 text-sm font-medium">
            {copiedMessage}
          </div>
        {/if}
      {:else}
        <div class="text-center py-8 text-gray-500">
          <div class="text-4xl mb-2">📤</div>
          <p>No ayah selected</p>
          <p class="text-sm mt-1">Select an ayah to share</p>
        </div>
      {/if}
    </div>
  </div>
</div> 