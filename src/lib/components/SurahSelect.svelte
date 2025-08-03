<Popover bind:open>
    <PopoverTrigger asChild class={[full_width_trigger && 'w-full']}>
        <Button
            {variant}
            {size}
            class={cn('flex items-center justify-between gap-1', className)}
            aria-label="اختر سورة"
        >
            {SURAH_NAMES_AR[surah - 1]}
            <ChevronsUpDownIcon class="size-3 opacity-70" />
        </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[240px] p-0" portalProps={{}}>
        <Command class="w-full px-2 text-sm" dir="rtl">
            <CommandInput placeholder="سورة" class="h-8" dir="rtl" />
            <CommandList class="max-h-40 overflow-auto">
                <CommandEmpty>لا توجد نتائج</CommandEmpty>
                <CommandGroup heading="" value="surahs">
                    {#each SURAH_NAMES_AR as name, index (index)}
                        <CommandItem value={name} onSelect={() => select_surah(index + 1)}>
                            <span class="mr-1">{to_arabic_numerals(index + 1)}.</span>
                            {name}
                            <CheckIcon
                                class={cn(surah === index + 1 ? 'mr-auto' : 'text-transparent')}
                            />
                        </CommandItem>
                    {/each}
                </CommandGroup>
            </CommandList>
        </Command>
    </PopoverContent>
</Popover>

<script>
import CheckIcon from '@lucide/svelte/icons/check'
import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down'

import {SURAH_NAMES_AR, to_arabic_numerals} from '~/stores/quranText.js'
import {Button} from '$lib/components/ui/button/index.js'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '$lib/components/ui/command/index.js'
import {Popover, PopoverContent, PopoverTrigger} from '$lib/components/ui/popover/index.js'
import {cn} from '$lib/utils.js'

let {
    surah = $bindable(1),
    size = 'sm',
    variant = 'ghost',
    class: className = '',
    onSelect = undefined,
    full_width_trigger = false,
} = $props()

let open = $state(false)

function select_surah(num) {
    surah = num
    if (onSelect) onSelect(num)
    open = false
}
</script>
