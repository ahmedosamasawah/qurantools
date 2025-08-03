export function isAfter(from, to) {
    return from.sura > to.sura || (from.sura === to.sura && from.ayah > to.ayah)
}

export function isBefore(to, from) {
    return to.sura < from.sura || (to.sura === from.sura && to.ayah < from.ayah)
}

export function createRangeHandler(range, picker_values, update_max_ayahs) {
    return function handleRangeChange(type, value) {
        range[type] = {sura: value.surah, ayah: value.ayah}
        picker_values[type] = {surah: value.surah, ayah: value.ayah}

        if (type === 'from' && isAfter(range.from, range.to)) {
            range.to = {...range.from}
            picker_values.to = {surah: range.to.sura, ayah: range.to.ayah}
        } else if (type === 'to' && isBefore(range.to, range.from)) {
            range.from = {...range.to}
            picker_values.from = {surah: range.from.sura, ayah: range.from.ayah}
        }

        update_max_ayahs()
    }
}
