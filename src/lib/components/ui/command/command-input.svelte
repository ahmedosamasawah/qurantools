<div class="relative flex items-center" data-slot="command-input-wrapper">
    <SearchIcon class="text-muted-foreground/60 absolute left-3 size-4" />
    <CommandPrimitive.Input
        id="input"
        data-slot="command-input"
        class={cn(
            'border-border placeholder:text-muted-foreground my-2 flex h-10 w-full rounded-lg border-2 py-2 pr-4 pl-10 text-sm outline-none disabled:cursor-not-allowed',
            className,
        )}
        placeholder="Search documentation..."
        bind:ref
        {...restProps}
        bind:value
    />
</div>

<script>
import SearchIcon from '@lucide/svelte/icons/search'
import {Command as CommandPrimitive} from 'bits-ui'

import {cn} from '$lib/utils.js'

let {
    ref = $bindable(null),
    class: className = undefined,
    value = $bindable(''),
    ...restProps
} = $props()
</script>
