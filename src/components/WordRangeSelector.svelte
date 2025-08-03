<div class="mb-3 rounded-md border p-3">
    <div class="mb-2 flex items-center justify-between">
        <div class="flex items-center gap-2">
            <Switch id="highlight-toggle" bind:checked={show_highlighting} size="sm" />
            <Label for="highlight-toggle" class="cursor-pointer text-sm font-medium"
                >نطاق الكلمات</Label
            >
        </div>
    </div>
    <div class="grid grid-cols-2 gap-3">
        <Popover bind:open={from_open}>
            <PopoverTrigger asChild>
                <Button
                    size="sm"
                    variant="outline"
                    class="h-8 w-full justify-between text-xs"
                    aria-label="اختر الكلمة الأولى"
                >
                    {extracted_words[word_range.from_word_index]?.word || 'اختر كلمة'}
                    <ChevronsUpDownIcon class="size-3 opacity-70" />
                </Button>
            </PopoverTrigger>
            <PopoverContent class="w-[200px] p-0" portalProps={{}}>
                <Command class="w-full px-2 text-sm" dir="rtl">
                    <CommandInput
                        placeholder="كلمة"
                        class="h-8"
                        dir="rtl"
                        bind:value={from_search}
                    />
                    <CommandList class="max-h-40 overflow-auto">
                        <CommandEmpty>لا توجد نتائج</CommandEmpty>
                        <CommandGroup heading="" value="from-words">
                            {#each filtered_from_words as word (word.globalIndex)}
                                <CommandItem
                                    value={word.globalIndex + '-' + word.word}
                                    onSelect={() => select_from_word(word.globalIndex)}
                                >
                                    <span class="mr-1">{word.globalIndex + 1}.</span>
                                    {word.word}
                                    <CheckIcon
                                        class={cn(
                                            word_range.from_word_index === word.globalIndex
                                                ? 'mr-auto'
                                                : 'text-transparent',
                                        )}
                                    />
                                </CommandItem>
                            {/each}
                            {#if from_visible_count < extracted_words.length}
                                <CommandItem onSelect={load_more_from_words}>
                                    <span class="font-medium text-blue-600">المزيد...</span>
                                </CommandItem>
                            {/if}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>

        <Popover bind:open={to_open}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    class="h-8 w-full justify-between text-xs"
                    aria-label="اختر الكلمة الأخيرة"
                >
                    {extracted_words[word_range.to_word_index]?.word || 'اختر كلمة'}
                    <ChevronsUpDownIcon class="size-3 opacity-70" />
                </Button>
            </PopoverTrigger>
            <PopoverContent class="w-[200px] p-0" portalProps={{}}>
                <Command class="w-full px-2 text-sm" dir="rtl">
                    <CommandInput placeholder="كلمة" class="h-8" dir="rtl" bind:value={to_search} />
                    <CommandList class="max-h-40 overflow-auto">
                        <CommandEmpty>لا توجد نتائج</CommandEmpty>
                        <CommandGroup heading="" value="to-words">
                            {#each filtered_to_words as word (word.globalIndex)}
                                <CommandItem
                                    value={word.globalIndex + '-' + word.word}
                                    onSelect={() => select_to_word(word.globalIndex)}
                                >
                                    <span class="mr-1">{word.globalIndex + 1}.</span>
                                    {word.word}
                                    <CheckIcon
                                        class={cn(
                                            word_range.to_word_index === word.globalIndex
                                                ? 'mr-auto'
                                                : 'text-transparent',
                                        )}
                                    />
                                </CommandItem>
                            {/each}
                            {#if to_visible_count < extracted_words.length}
                                <CommandItem onSelect={load_more_to_words}>
                                    <span class="font-medium text-blue-600">المزيد...</span>
                                </CommandItem>
                            {/if}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    </div>
</div>

<script>
import CheckIcon from '@lucide/svelte/icons/check'
import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down'

import {Button} from '$lib/components/ui/button/index.js'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '$lib/components/ui/command/index.js'
import {Label} from '$lib/components/ui/label/index.js'
import {Popover, PopoverContent, PopoverTrigger} from '$lib/components/ui/popover/index.js'
import {Switch} from '$lib/components/ui/switch/index.js'
import {cn} from '$lib/utils.js'

let {
    word_range = $bindable(),
    extracted_words = [],
    show_highlighting = $bindable(false),
} = $props()

let from_open = $state(false)
let to_open = $state(false)
let from_search = $state('')
let to_search = $state('')
let from_visible_count = $state(100)
let to_visible_count = $state(100)

const WORDS_PER_BATCH = 100

const filterWords = (search, visibleCount) => {
    const trimmedSearch = search.trim()
    return trimmedSearch
        ? extracted_words.filter(w => w.word.includes(trimmedSearch)).slice(0, visibleCount)
        : extracted_words.slice(0, visibleCount)
}

const filtered_from_words = $derived(filterWords(from_search, from_visible_count))
const filtered_to_words = $derived(filterWords(to_search, to_visible_count))

function select_from_word(globalIndex) {
    if (!extracted_words.length) return

    const clampedIndex = Math.max(0, Math.min(globalIndex, extracted_words.length - 1))
    word_range.from_word_index = clampedIndex

    if (word_range.to_word_index < clampedIndex) {
        word_range.to_word_index = clampedIndex
    }

    from_open = false
    from_search = ''
}

function select_to_word(globalIndex) {
    if (!extracted_words.length) return

    const clampedIndex = Math.max(0, Math.min(globalIndex, extracted_words.length - 1))
    word_range.to_word_index = clampedIndex

    if (word_range.from_word_index > clampedIndex) {
        word_range.from_word_index = clampedIndex
    }

    to_open = false
    to_search = ''
}

const load_more_from_words = () => (from_visible_count += WORDS_PER_BATCH)
const load_more_to_words = () => (to_visible_count += WORDS_PER_BATCH)

$effect(() => {
    if (!from_open) {
        from_search = ''
        from_visible_count = WORDS_PER_BATCH
    }
    if (!to_open) {
        to_search = ''
        to_visible_count = WORDS_PER_BATCH
    }
})
</script>
