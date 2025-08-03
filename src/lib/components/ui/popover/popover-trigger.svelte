<PopoverPrimitive.Trigger
    bind:ref
    data-slot="popover-trigger"
    class={cn('', className)}
    {...restProps}
/>

<script>
import {Popover as PopoverPrimitive} from 'bits-ui'

import {cn} from '$lib/utils.js'

let {ref = $bindable(null), class: className = undefined, ...restProps} = $props()
</script>
