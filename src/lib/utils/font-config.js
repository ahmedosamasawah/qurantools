export const FONTS = {
    uthmanic_hafs_v20: {
        name: 'الخط العثماني - حفص',
        riwayat: 'hafs',
        url: 'uthmanic_hafs_v20.ttf',
    },
    uthmanic_warsh_v21: {
        name: 'الخط العثماني - ورش',
        riwayat: 'warsh',
        url: 'uthmanic_warsh_v21.ttf',
    },
    uthmanic_shuba_v20: {
        name: 'الخط العثماني - شعبة',
        riwayat: 'shuba',
        url: 'uthmanic_shuba_v20.ttf',
    },
    uthmanic_qaloun_v21: {
        name: 'الخط العثماني - قالون',
        riwayat: 'qaloun',
        url: 'uthmanic_qaloun_v21.ttf',
    },
    uthmanic_sousi_v20: {
        name: 'الخط العثماني - السوسي',
        riwayat: 'sousi',
        url: 'uthmanic_sousi_v20.ttf',
    },
    uthmanic_douri_v20: {
        name: 'الخط العثماني - الدوري',
        riwayat: 'douri',
        url: 'uthmanic_douri_v20.ttf',
    },
    QCF2001: {
        name: 'مصحف المدينة (QCF)',
        riwayat: null,
        url: null,
    },
    Kitab: {
        name: 'كتاب',
        riwayat: null,
        url: 'https://raw.githubusercontent.com/nuqayah/kitab-font/master/Kitab-Regular.ttf',
    },
    Amiri: {
        name: 'أميري',
        riwayat: null,
        url: null,
    },
    'Noto Naskh Arabic': {
        name: 'نوتو نسخ',
        riwayat: null,
        url: null,
    },
}

export const RIWAYAT_NAMES = {
    hafs: 'حفص عن عاصم',
    warsh: 'ورش عن نافع',
    shuba: 'شعبة عن عاصم',
    qaloun: 'قالون عن نافع',
    sousi: 'السوسي عن أبي عمرو',
    douri: 'الدوري عن أبي عمرو',
}

export function getFontByRiwayat(riwayat) {
    return Object.keys(FONTS).find(fontKey => FONTS[fontKey].riwayat === riwayat)
}

export function getFontNames() {
    return Object.fromEntries(Object.entries(FONTS).map(([key, config]) => [key, config.name]))
}

export function getRiwayatFonts() {
    return Object.fromEntries(
        Object.entries(FONTS)
            .filter(([, config]) => config.riwayat)
            .map(([fontKey, config]) => [config.riwayat, fontKey]),
    )
}
