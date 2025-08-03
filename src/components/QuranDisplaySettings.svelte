<div class="mb-3 grid grid-cols-2 gap-2">
  <div>
      <Label class="text-xs">الرواية</Label>
      <Select type="single" value={riwayat} onValueChange={val => (riwayat = val)}>
          <SelectTrigger class="h-8 w-full text-xs">
              <span>{riwayat_names[riwayat]}</span>
          </SelectTrigger>
          <SelectContent dir="rtl" portalProps={{}}>
              {#each Object.entries(riwayat_names) as [key, name]}
                  <SelectItem label={name} value={key} class="text-xs">{name}</SelectItem>
              {/each}
          </SelectContent>
      </Select>
  </div>
  <div>
      <Label class="text-xs">نوع النص</Label>
      <Select
          type="single"
          value={text_type}
          onValueChange={val => (text_type = val)}
          disabled={riwayat !== 'hafs' || riwayat_states[riwayat]?.loaded}
      >
          <SelectTrigger class="h-8 w-full text-xs">
              <span>
                  {riwayat !== 'hafs' || riwayat_states[riwayat]?.loaded
                      ? riwayat_names[riwayat]
                      : text_type === 'uthmani'
                        ? 'عثماني'
                        : 'إملائي'}
              </span>
          </SelectTrigger>
          <SelectContent dir="rtl" portalProps={{}}>
              <SelectItem label="uthmani" value="uthmani" class="text-xs"
                  >الرسم العثماني</SelectItem
              >
              <SelectItem label="imlaai" value="imlaai" class="text-xs">الرسم الإملائي</SelectItem
              >
          </SelectContent>
      </Select>
  </div>
</div>

<div class="mb-3 grid grid-cols-2 gap-2">
  <div>
      <Label class="text-xs">الخط</Label>
      <Select type="single" value={quran_font} onValueChange={val => (quran_font = val)}>
          <SelectTrigger class="h-8 w-full text-xs">
              <span class="truncate"
                  >{font_names[quran_font]?.replace('الخط العثماني - ', '') || quran_font}</span
              >
          </SelectTrigger>
          <SelectContent dir="rtl" portalProps={{}}>
              {#each Object.entries(font_names) as [font_key, font_label]}
                  <SelectItem label={font_label} value={font_key} class="text-xs"
                      >{font_label}</SelectItem
                  >
              {/each}
          </SelectContent>
      </Select>
  </div>
  <div>
      <Label class="text-xs">الحجم</Label>
      <NumberInput min={14} max={72} step={1} bind:value={font_size} class="h-8 w-full text-xs" />
  </div>
  <div>
      <Label class="text-xs">نمط العرض</Label>
      <Select type="single" value={layout_mode} onValueChange={val => (layout_mode = val)}>
          <SelectTrigger class="h-8 w-full text-xs">
              <span>{layout_mode === 'line' ? 'سطر لكل آية' : 'مصحف سطر واحد'}</span>
          </SelectTrigger>
          <SelectContent dir="rtl" portalProps={{}}>
              <SelectItem label="سطر لكل آية" value="line" class="text-xs">سطر لكل آية</SelectItem
              >
              <SelectItem label="مصحف سطر واحد" value="mushaf-single-line" class="text-xs"
                  >مصحف سطر واحد</SelectItem
              >
          </SelectContent>
      </Select>
  </div>
  <div>
      <Label class="text-xs">تباعد الكلمات (<span dir="ltr">{word_spacing}px</span>)</Label>
      <NumberInput
          min={0}
          max={50}
          step={1}
          bind:value={word_spacing}
          class="h-8 w-full text-xs"
      />
  </div>
</div>

<div class="mb-3 rounded-md border p-3">
  <p class="mb-3 text-sm font-medium">نسخ المحتوى</p>

  <div class="mb-3 rounded-md bg-gray-50 p-2">
      <p class="mb-2 text-xs font-medium text-gray-700">نوع المحتوى</p>
      <RadioGroup bind:value={copy_mode}>
          <div class="flex items-center gap-1">
              <RadioGroupItem value="all_ayahs" id="copy-all-ayahs" class="h-3 w-3" />
              <Label for="copy-all-ayahs" class="cursor-pointer text-xs"
                  >جميع الآيات المختارة</Label
              >
          </div>
          <div class="flex items-center gap-1">
              <RadioGroupItem
                  value="word_range"
                  id="copy-word-range"
                  disabled={!extracted_words.length}
                  class="h-3 w-3"
              />
              <Label for="copy-word-range" class="cursor-pointer text-xs">
                  نطاق الكلمات فقط
                  {#if !extracted_words.length}
                      <span class="text-gray-400">(غير متاح)</span>
                  {/if}
              </Label>
          </div>
      </RadioGroup>
  </div>

  <div class="flex justify-between gap-2">
      <div class="w-full">
          <Label class="text-xs text-gray-700">تنسيق النسخ</Label>
          <Select type="single" value={copy_format} onValueChange={val => (copy_format = val)}>
              <SelectTrigger class="h-8 w-full text-xs">
                  <span
                      >{copy_format === 'plain'
                          ? 'نص عادي'
                          : copy_format === 'word'
                            ? 'Word'
                            : 'HTML'}</span
                  >
              </SelectTrigger>
              <SelectContent portalProps={{}} dir="rtl">
                  <SelectItem value="plain" label="نص عادي">نص عادي</SelectItem>
                  <SelectItem value="word" label="Word">Word</SelectItem>
                  <SelectItem value="html" label="HTML">HTML</SelectItem>
              </SelectContent>
          </Select>
      </div>
      <div class="flex w-full flex-col">
          <Label class="text-xs text-gray-700">&nbsp;</Label>
          <Button onclick={handle_unified_copy} disabled={!can_copy} class="h-9 text-xs">
              <Copy class="h-3 w-3" />
              <span class="hidden sm:inline">نسخ</span>
          </Button>
      </div>
  </div>
</div>

<div class="mb-3">
  <Label class="text-xs">الألوان</Label>
  <div class="mt-1 grid grid-cols-4 gap-2 *:flex *:flex-col *:items-center *:gap-1">
      <div>
          <input
              type="color"
              bind:value={colors.text}
              class="h-6 w-6 rounded border-0"
              title="لون النص"
          />
          <span class="text-[15px] text-amber-700">النص</span>
      </div>
      <div>
          <input
              type="color"
              bind:value={colors.stop}
              class="h-6 w-6 rounded border-0"
              title="علامات الوقوف"
          />
          <span class="text-[15px] text-amber-700">الوقوف</span>
      </div>
      <div>
          <input
              type="color"
              bind:value={colors.hizb}
              class="h-6 w-6 rounded border-0"
              title="لون الحزب"
          />
          <span class="text-[15px] text-amber-700">الحزب</span>
      </div>
      <div>
          <input
              type="color"
              bind:value={colors.sajda}
              class="h-6 w-6 rounded border-0"
              title="لون السجدة"
          />
          <span class="text-[15px] text-amber-700">السجدة</span>
      </div>
  </div>
</div>

<div class="mb-3 space-y-3 rounded-md bg-white/40 p-2 text-xs">
  <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div class="flex items-center gap-2">
          <Checkbox
              id="copy-matched"
              class="h-3 w-3"
              checked={copy_matched}
              disabled={!search_word.trim()}
              onCheckedChange={checked => (copy_matched = !!checked)}
          />
          <Label for="copy-matched" class="cursor-pointer text-xs">الآيات المطابقة فقط</Label>
      </div>
      <div class="flex items-center gap-2">
          <Checkbox
              id="include-references"
              class="h-3 w-3"
              checked={include_references}
              onCheckedChange={checked => (include_references = !!checked)}
          />
          <Label for="include-references" class="cursor-pointer text-xs">تضمين المراجع</Label>
      </div>
      <div class="flex items-center gap-2">
          <Checkbox
              id="bold-text"
              class="h-3 w-3"
              checked={bold_text}
              onCheckedChange={checked => (bold_text = !!checked)}
          />
          <Label for="bold-text" class="cursor-pointer text-xs">نص عريض</Label>
      </div>
  </div>

  <div class="rounded-md border p-2">
      <p class="mb-2 font-medium">نص قبل الآيات</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {#each [{key: 'qala', label: 'قال تعالى', title: ''}, {key: 'basmala', label: 'البسملة', title: 'بسم الله الرحمن الرحيم'}, {key: 'istiadha', label: 'الاستعاذة', title: 'أعوذ بالله من الشيطان الرجيم'}] as item}
              <div class="flex items-center gap-2">
                  <Checkbox
                      id="prepend-{item.key}"
                      class="h-3 w-3"
                      checked={prepend[item.key]}
                      onCheckedChange={checked => (prepend[item.key] = !!checked)}
                      title={item.title}
                  />
                  <Label for="prepend-{item.key}" class="cursor-pointer text-xs"
                      >{item.label}</Label
                  >
              </div>
          {/each}
      </div>
  </div>

  <div class="rounded-md border p-2">
      <p class="mb-2 font-medium">خيارات ترقيم الآيات</p>
      <div class="grid grid-cols-2 gap-2">
          <div class="flex items-center gap-2">
              <Checkbox
                  id="show-verse-numbers"
                  class="h-3 w-3"
                  checked={show_verse_numbers}
                  onCheckedChange={checked => (show_verse_numbers = !!checked)}
              />
              <Label for="show-verse-numbers" class="cursor-pointer text-xs"
                  >إظهار أرقام الآيات</Label
              >
          </div>
          <div class="flex items-center gap-2">
              <Checkbox
                  id="show-number-parentheses"
                  class="h-3 w-3"
                  checked={show_number_parentheses}
                  onCheckedChange={checked => (show_number_parentheses = !!checked)}
              />
              <Label for="show-number-parentheses" class="cursor-pointer text-xs"
                  >أقواس حول الرقم</Label
              >
          </div>
          <div class="flex items-center gap-2">
              <Checkbox
                  id="show-ayah-symbol"
                  class="h-3 w-3"
                  checked={show_ayah_symbol}
                  onCheckedChange={checked => (show_ayah_symbol = !!checked)}
              />
              <Label for="show-ayah-symbol" class="cursor-pointer text-xs">رمز ۝ قبل الرقم</Label>
          </div>
          <div class="flex items-center gap-1">
              <Label class="shrink-0 text-xs">فاصل الآيات:</Label>
              <input
                  type="text"
                  bind:value={ayah_separator}
                  maxlength="3"
                  class="h-6 w-14 rounded border px-1 text-xs"
              />
          </div>
      </div>
  </div>
</div>

<Dialog>
  <div class="grid grid-cols-3 gap-2">
      <DialogTrigger asChild>
          <Button variant="outline" size="sm" class="w-full text-xs">
              <Download class="h-3 w-3" />
              <span class="ml-1">تحميل الخطوط</span>
          </Button>
      </DialogTrigger>
      <input
          type="file"
          accept="application/json"
          hidden
          bind:this={file_input}
          onchange={handle_file_import}
      />
      <Button variant="outline" onclick={download_settings} class="w-full text-xs">
          <Download class="size-3" />
          <span class="hidden sm:inline">تصدير الإعدادات</span>
      </Button>
      <Button variant="outline" onclick={() => file_input?.click()} class="w-full text-xs">
          <Upload class="size-3" />
          <span class="hidden sm:inline">استيراد الإعدادات</span>
      </Button>
  </div>

  <DialogContent class="max-w-sm" portalProps={{}}>
      <DialogHeader>
          <DialogTitle class="text-right text-base">تحميل خطوط المصحف</DialogTitle>
      </DialogHeader>
      <ul class="max-h-60 space-y-2 overflow-auto p-1" dir="rtl">
          {#each Object.entries(font_names) as [key, label]}
              <li class="flex items-center justify-between gap-2">
                  <span class="truncate text-sm">{label}</span>
                  <Button
                      href={get_font_url(key)}
                      download
                      variant="link"
                      size="sm"
                      class="text-xs"
                  >
                      <Download class="h-3 w-3" />
                  </Button>
              </li>
          {/each}
      </ul>
  </DialogContent>
</Dialog>

<script>
import {Copy, Download, Upload} from '@lucide/svelte'
import NumberInput from 'components/src/NumberInput.svelte'

const FONT_BASE_URL = 'https://qcore-files.slk.is/api/serve/quran/'

function get_font_url(fontKey) {
  return fontKey === 'Kitab'
      ? 'https://raw.githubusercontent.com/nuqayah/kitab-font/master/Kitab-Regular.ttf'
      : `${FONT_BASE_URL}${fontKey}.ttf`
}

function get_settings_obj() {
  return {
      v: 1,
      colors,
      riwayat,
      text_type,
      quran_font,
      font_size,
      copy_matched,
      include_references,
      show_verse_numbers,
      bold_text,
      word_spacing,
      prepend,
      show_number_parentheses,
      show_ayah_symbol,
      ayah_separator,
      layout_mode,
  }
}

function download_settings() {
  const json = JSON.stringify(get_settings_obj(), null, 2)
  const blob = new Blob([json], {type: 'application/json'})
  click_link(URL.createObjectURL(blob), {download: 'quran-display-settings.json'})
}

let file_input

function handle_file_import(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
      try {
          const obj = JSON.parse(reader.result?.toString() || '{}')
          if (obj.riwayat) riwayat = obj.riwayat
          if (obj.text_type) text_type = obj.text_type
          if (obj.quran_font) quran_font = obj.quran_font
          if (obj.font_size) font_size = obj.font_size
          if (obj.copy_matched !== undefined) copy_matched = obj.copy_matched
          if (obj.include_references !== undefined) include_references = obj.include_references
          if (obj.show_verse_numbers !== undefined) show_verse_numbers = obj.show_verse_numbers
          if (obj.bold_text !== undefined) bold_text = obj.bold_text
          if (obj.word_spacing !== undefined) word_spacing = obj.word_spacing
          if (obj.prepend) prepend = obj.prepend
          if (obj.show_number_parentheses !== undefined)
              show_number_parentheses = obj.show_number_parentheses
          if (obj.show_ayah_symbol !== undefined) show_ayah_symbol = obj.show_ayah_symbol
          if (obj.ayah_separator) ayah_separator = obj.ayah_separator
          if (obj.layout_mode) layout_mode = obj.layout_mode
          if (obj.colors) colors = obj.colors
          show_notification('تم استيراد الإعدادات', 'success')
      } catch {
          show_notification('فشل استيراد الملف', 'error')
      }
  }
  reader.readAsText(file)
}

import {click_link} from 'components/src/util.js'

import {show_notification} from '~/App.svelte'
import {Button} from '$lib/components/ui/button/index.js'
import {Checkbox} from '$lib/components/ui/checkbox/index.js'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '$lib/components/ui/dialog/index.js'
import {Label} from '$lib/components/ui/label/index.js'
import {RadioGroup, RadioGroupItem} from '$lib/components/ui/radio-group/index.js'
import {Select, SelectContent, SelectItem, SelectTrigger} from '$lib/components/ui/select/index.js'

let {
  riwayat = $bindable(),
  text_type = $bindable(),
  quran_font = $bindable(),
  font_size = $bindable(),
  colors = $bindable(),
  copy_matched = $bindable(),
  include_references = $bindable(),
  show_verse_numbers = $bindable(),
  bold_text = $bindable(),
  word_spacing = $bindable(),
  prepend = $bindable(),
  show_number_parentheses = $bindable(),
  show_ayah_symbol = $bindable(),
  ayah_separator = $bindable(),
  layout_mode = $bindable(),
  extracted_words = [],
  copy_word_range = () => {},
  search_word,
  selected_ayahs,
  riwayat_states,
  riwayat_names,
  font_names,
  copy_selected_text,
} = $props()

let copy_mode = $state('all_ayahs')
let copy_format = $state('plain')

const can_copy = $derived(() => {
  if (copy_mode === 'word_range') return extracted_words.length > 0
  return selected_ayahs.length > 0
})

function handle_unified_copy() {
  if (copy_mode === 'word_range') copy_word_range(copy_format)
  else copy_selected_text(copy_format)
}
</script>
