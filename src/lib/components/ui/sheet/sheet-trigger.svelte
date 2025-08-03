<SheetPrimitive.Trigger bind:ref data-slot="sheet-trigger" {...restProps} />

<script>
import {Dialog as SheetPrimitive} from 'bits-ui'

let {ref = $bindable(null), ...restProps} = $props()
</script>
