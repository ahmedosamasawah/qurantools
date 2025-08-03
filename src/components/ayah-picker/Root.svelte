<Popover.Root bind:open>
    <Popover.Trigger asChild class="w-full min-w-0">
        <Trigger {value} {placeholder} />
    </Popover.Trigger>
    <Popover.Content class="w-full min-w-0 space-y-3 p-3" portalProps={{}}>
        <Content {value} {textType} onSelect={handle_select} />
    </Popover.Content>
</Popover.Root>

<script>
import * as Popover from '$lib/components/ui/popover/index.js'
import {get_verse} from '$lib/utils/quranData.js'

import Content from './Content.svelte'
import Trigger from './Trigger.svelte'

let open = $state(false)

let {
    value = $bindable(null),
    textType = 'imlaai',
    onSelect = (_v, _close) => {},
    placeholder = 'اختر آية...',
} = $props()

function handle_select(v, close = false) {
    value = v
    if (close) open = false
    onSelect(v, close)
}

$effect(() => {
    if (value?.surah && value?.ayah && (!value.text || !value.surah_name))
        get_verse(value.surah, value.ayah, {textType: 'uthmani'}).then(v => {
            if (v) value = v
        })
})
</script>
