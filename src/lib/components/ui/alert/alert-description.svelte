<div
    bind:this={ref}
    data-slot="alert-description"
    class={cn(
        'text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed',
        className,
    )}
    {...restProps}
>
    {@render children?.()}
</div>

<script>
import {cn} from '$lib/utils.js'

let {ref = $bindable(null), class: className = undefined, children, ...restProps} = $props()
</script>
