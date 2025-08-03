<Button
    variant="outline"
    size="sm"
    class="font-prose flex h-7 w-full items-center justify-start gap-3 bg-white"
>
    {#if value}
        <p class="relative inline-block max-w-[90%] overflow-hidden text-sm">
            {value?.text}
        </p>
        <div class="mr-auto flex items-center gap-1 text-[#857f55]">
            <p class="mr-auto text-sm">{value?.surah_name}</p>
            <p class="text-lg font-bold">
                {to_arabic_numerals(value?.ayah || 0)}
            </p>
        </div>
    {:else}
        <p class="text-muted-foreground inline-block text-sm">
            {placeholder}
        </p>
    {/if}
    <ChevronsUpDownIcon class="mr-auto size-3 opacity-60" />
</Button>

<script>
import ChevronsUpDownIcon from '@lucide/svelte/icons/chevrons-up-down'

import {to_arabic_numerals} from '~/stores/quranText.js'
import {Button} from '$lib/components/ui/button/index.js'

let {value = null, placeholder = 'اختر آية...'} = $props()
</script>
