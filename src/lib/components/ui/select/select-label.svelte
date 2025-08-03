<div
    bind:this={ref}
    data-slot="select-label"
    class={cn('text-muted-foreground px-2 py-1.5 text-xs', className)}
    {...restProps}
>
    {@render children?.()}
</div>

<script>
import {cn} from '$lib/utils.js'

let {ref = $bindable(null), class: className, children, ...restProps} = $props()
</script>
