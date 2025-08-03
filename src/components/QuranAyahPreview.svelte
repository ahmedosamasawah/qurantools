<div class="h-full overflow-hidden rounded-md" style="--frame-color: #c8b26e; --bg-color: #f8f7f2;">
  <div
      style="border: 5px solid var(--bg-color); sm:border-width: 10px;"
      class="h-full max-h-128 overflow-y-auto p-4"
  >
      {#if prepend.qala || prepend.basmala || prepend.istiadha}
          <div class={'ayah-prepend mb-3 ' + textClasses} dir="rtl" style={textStyle}>
              {#if prepend.qala}قال تعالى<br />{/if}
              {#if prepend.istiadha}أعوذ بالله من الشيطان الرجيم<br />{/if}
              {#if prepend.basmala}بسم الله الرحمن الرحيم<br />{/if}
          </div>
      {/if}
      {#if word_highlighting && extracted_words.length > 0}
          <div class={textClasses} dir="rtl" style={textStyle}>
              {@html colorizeMarks(
                  createGlobalHighlightHTML(
                      selected_ayahs,
                      extracted_words,
                      word_range,
                      search_word,
                      show_verse_numbers,
                      ayah_separator,
                      show_ayah_symbol,
                      show_number_parentheses,
                      to_arabic_numerals,
                  ),
                  colors,
              )}
          </div>
      {:else if layout_mode === 'mushaf-single-line'}
          <div class={'ayah-mushaf-container ' + textClasses} dir="rtl" style={textStyle}>
              {#each selected_ayahs as ayah}
                  <span
                      class="ayah-mushaf-item cursor-pointer rounded-sm px-1 py-0.5 transition-colors hover:bg-gray-50"
                      onclick={() => open_ayah_share(ayah)}
                      onkeydown={e =>
                          e.key === 'Enter' || e.key === ' ' ? open_ayah_share(ayah) : null}
                      role="button"
                      tabindex="0"
                      title="اضغط لمشاركة الآية"
                  >
                      {@html colorizeMarks(get_formatted_ayah_text(ayah), colors)}
                      {#if show_verse_numbers}
                          {ayah_separator}
                          {#if show_ayah_symbol}۝{/if}
                          {#if show_number_parentheses}
                              ({to_arabic_numerals(ayah.ayah_num)})
                          {:else}
                              {to_arabic_numerals(ayah.ayah_num)}
                          {/if}
                      {/if}
                  </span>
              {/each}
          </div>
      {:else}
          {#each selected_ayahs as ayah}
              <div
                  class="ayah-container cursor-pointer rounded p-2 transition-colors hover:bg-gray-50"
                  onclick={() => open_ayah_share(ayah)}
                  onkeydown={e =>
                      e.key === 'Enter' || e.key === ' ' ? open_ayah_share(ayah) : null}
                  role="button"
                  tabindex="0"
                  title="اضغط لمشاركة الآية"
              >
                  <div class={'ayah-text ' + textClasses} dir="rtl" style={textStyle}>
                      {@html colorizeMarks(get_formatted_ayah_text(ayah), colors)}
                      {#if show_verse_numbers}
                          {ayah_separator}
                          {#if show_ayah_symbol}۝{/if}
                          {#if show_number_parentheses}
                              ({to_arabic_numerals(ayah.ayah_num)})
                          {:else}
                              {to_arabic_numerals(ayah.ayah_num)}
                          {/if}
                      {/if}
                  </div>
              </div>
          {/each}
      {/if}

      {#if include_references && selected_ayahs.length > 0}
          <div class="text-muted-foreground mt-4 text-center text-sm">
              {generateRangeReference(selected_ayahs)}
          </div>
      {/if}
  </div>
  <div
      class="flex w-full flex-wrap items-center justify-center gap-2 justify-self-center bg-(--frame-color) px-3 py-1"
      dir="ltr"
  >
      <Button
          size="sm"
          variant="outline"
          aria-label="الصفحة السابقة"
          disabled={current_page <= 1}
          onclick={() => set_page(current_page - 1)}
      >
          <ChevronLeft class="size-3" />
      </Button>

      <NumberInput
          min={1}
          step={1}
          max={604}
          class="h-8 max-w-11 text-center"
          bind:value={current_page}
      />

      <Button
          size="sm"
          variant="outline"
          aria-label="الصفحة التالية"
          disabled={current_page >= 604}
          onclick={() => set_page(current_page + 1)}
      >
          <ChevronRight class="size-3" />
      </Button>
  </div>
</div>

<script>
import {ChevronLeft, ChevronRight} from '@lucide/svelte'
import NumberInput from 'components/src/NumberInput.svelte'

import {highlight_search_word, to_arabic_numerals} from '~/stores/quranText.js'
import {Button} from '$lib/components/ui/button/index.js'
import {generateRangeReference} from '$lib/utils/copy-formatters.js'
// @ts-ignore
import QCF_DATA from '$lib/utils/qcf-data.txt?raw'
import {colorizeMarks} from '$lib/utils/text-formatting.js'
import {createGlobalHighlightHTML} from '$lib/utils/word-extraction.js'

let {
  selected_ayahs = $bindable(),
  from_sura = $bindable(1),
  from_ayah = $bindable(1),
  to_sura = $bindable(1),
  to_ayah = $bindable(7),
  from_value = $bindable({surah: 1, ayah: 1}),
  to_value = $bindable({surah: 1, ayah: 7}),
  font_size,
  quran_font,
  colors,
  search_word,
  include_references,
  open_ayah_share,
  bold_text = false,
  word_spacing = 0,
  show_verse_numbers = true,
  show_number_parentheses = false,
  show_ayah_symbol = false,
  ayah_separator = ' ',
  layout_mode = 'line',
  prepend = {
      qala: false,
      basmala: false,
      istiadha: false,
  },
  word_range = {from_word_index: 0, to_word_index: 0},
  extracted_words = [],
  word_highlighting = false,
} = $props()

const textClasses = $derived(
  `leading-relaxed [word-spacing:var(--word-spacing)] ${bold_text ? 'font-black' : 'font-normal'} text-[${font_size}px]`,
)

const textStyle = $derived(
  `font-family: '${quran_font}', 'Kitab', serif; color: ${colors.text}; --word-spacing: ${word_spacing}px;`,
)

const page_ranges = []
const ayah_to_page = new Map()

for (const line of QCF_DATA.trim().split('\n')) {
  if (!line) continue
  const [sStr, aStr, pStr] = line.split(',')
  const sura = Number(sStr)
  const ayah = Number(aStr)
  const page = Number(pStr)

  if (!page_ranges[page])
      page_ranges[page] = {
          start_sura: sura,
          start_ayah: ayah,
          end_sura: sura,
          end_ayah: ayah,
      }
  else {
      page_ranges[page].end_sura = sura
      page_ranges[page].end_ayah = ayah
  }

  const key = `${sura}-${ayah}`
  if (!ayah_to_page.has(key)) ayah_to_page.set(key, page)
}

let current_page = $state(1)

function set_page(page_num) {
  if (!page_num || isNaN(page_num)) return
  if (page_num < 1) page_num = 1
  if (page_num > 604) page_num = 604

  current_page = page_num

  const range = page_ranges[page_num]
  if (!range) return

  from_sura = range.start_sura
  from_ayah = range.start_ayah === 0 ? 1 : range.start_ayah
  from_value = {surah: from_sura, ayah: from_ayah}

  to_sura = range.end_sura
  to_ayah = range.end_ayah === 0 ? 1 : range.end_ayah
  to_value = {surah: to_sura, ayah: to_ayah}
}

$effect(() => {
  const p = ayah_to_page.get(`${from_sura}-${from_ayah}`)
  if (p && p !== current_page) set_page(p)
})

function get_formatted_ayah_text(ayah) {
  let text = ayah.text
  if (search_word.trim()) text = highlight_search_word(text, search_word)
  return text
}
</script>

<style>
.ayah-container:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.ayah-text {
  font-family: var(--quran-font), 'Kitab', serif;
}

.ayah-mushaf-container {
  font-family: var(--quran-font), 'Kitab', serif;
  line-height: 1.8;
  text-align: justify;
}

.ayah-mushaf-item {
  display: inline;
  margin: 0;
  border-radius: 4px;
}

.ayah-mushaf-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.ayah-separator {
  color: #c8b26e;
  font-weight: bold;
  margin: 0 4px;
  display: inline;
}
</style>
