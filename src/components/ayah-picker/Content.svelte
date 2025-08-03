<Command class="font-prose h-auto w-[400px] text-sm" filter={() => true} dir="rtl">
    <label class="mb-1 block text-xs font-medium" for="surah">اختيار آية</label>
    <div class="mb-2 flex gap-2">
        <div class="w-full">
            <SurahSelect
                bind:surah={local_surah}
                full_width_trigger
                variant="outline"
                class="w-full"
                onSelect={num => {
                    local_surah = num
                    local_ayah = 1
                }}
                size="sm"
            />
        </div>

        <NumberInput
            id="ayah"
            min={1}
            step={1}
            max={verse_count}
            bind:value={local_ayah}
            class="h-8 w-12 text-sm"
        />
    </div>

    <label class="block text-xs font-medium" for="search">بحث عن آية</label>
    <CommandInput
        id="search"
        placeholder="ابحث عن آية..."
        bind:value={search}
        dir="rtl"
        class="h-8"
    />

    {#if !search.trim() && preview_verse}
        <p class="my-2 inline-block max-h-40 max-w-full overflow-auto text-sm">
            {preview_verse.text}
            <span class="text-md mr-1 font-bold text-[#65541e]">
                {to_arabic_numerals(preview_verse.ayah)}
            </span>
        </p>
    {/if}

    <CommandList class={['max-h-40 overflow-auto rounded border p-1', !hits.length && 'hidden']}>
        {#if hits.length}
            {#each hits as hit}
                <CommandItem
                    value={hit.surah + ':' + hit.ayah}
                    onSelect={() => pick_hit(hit)}
                    class="py-1"
                >
                    <div class="w-full">
                        <div class="float-left text-xs whitespace-nowrap opacity-60">
                            [{hit.surah_name}
                            {to_arabic_numerals(hit.ayah)}]
                        </div>
                        <p class="hover:bg-muted cursor-pointer rounded text-start">
                            {@html highlight_text(hit.snippet, search)}
                        </p>
                    </div>
                </CommandItem>
            {/each}
        {:else if search.trim()}
            <CommandEmpty>لا توجد نتائج</CommandEmpty>
        {/if}
    </CommandList>
</Command>

<script>
import NumberInput from 'components/src/NumberInput.svelte'

import {normalize_arabic, SURAH_VERSES_COUNT, to_arabic_numerals} from '~/stores/quranText.js'
import SurahSelect from '$lib/components/SurahSelect.svelte'
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from '$lib/components/ui/command/index.js'
import {get_verse, search as search_ayahs} from '$lib/utils/quranData.js'

function highlight_text(text, query) {
    query = query?.trim()
    if (!query) return text

    const HARAKAT = '[\u064B-\u0652\u0670\u0672-\u0674\u06D6-\u06ED\u08F0-\u08FF]*'

    const cleanQuery = normalize_arabic(query)

    const parts = [...cleanQuery].map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    const pattern = parts.join(HARAKAT)

    let regex
    try {
        regex = new RegExp(pattern, 'gi')
    } catch {
        return text
    }

    return text.replace(
        regex,
        match => `<mark class="bg-yellow-200 dark:bg-yellow-700 rounded px-px">${match}</mark>`,
    )
}

let {value = null, onSelect = () => {}, textType = 'imlaai'} = $props()

let hits = $state([])
let search = $state('')
let search_timer = null

let local_ayah = $state(value?.ayah || 1)
let local_surah = $state(value?.surah || 1)
let verse_count = $derived(SURAH_VERSES_COUNT[local_surah - 1] || 7)

let preview_verse = $state(null)

let is_first_preview = true

$effect(() => {
    clearTimeout(search_timer)
    if (!search.trim()) {
        hits = []
        return
    }
    search_timer = setTimeout(
        async () =>
            (hits = await search_ayahs(search.trim(), {
                limit: 50,
                textType: /** @type any */ (textType),
            })),
        200,
    )
})

async function update_preview() {
    if (local_ayah > verse_count || local_ayah < 1) local_ayah = 1

    preview_verse = await get_verse(local_surah, local_ayah, {
        textType: /** @type any */ (textType),
    })

    if (is_first_preview) {
        is_first_preview = false
        return
    }

    onSelect(
        {
            surah: local_surah,
            ayah: local_ayah,
            surah_name: preview_verse.surah_name,
            text: preview_verse.text,
        },
        false,
    )
}

$effect(() => {
    update_preview()
})

function pick_hit(hit) {
    local_surah = hit.surah
    local_ayah = hit.ayah
    hits = []
    search = ''
    onSelect(
        {
            surah: local_surah,
            ayah: local_ayah,
            surah_name: hit.surah_name,
            text: hit.text,
        },
        true,
    )
}
</script>
