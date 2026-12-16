import { useState } from 'react';
import type { SpotDiffStageId } from '../types/game';

export interface DifferenceTarget {
  id: string;
  label: string;
  cx: number;
  cy: number;
  r: number;
  altSpot?: {
    cx: number;
    cy: number;
    r: number;
  };
}

export interface SpotDiffStageMeta {
  id: SpotDiffStageId;
  title: string;
  subtitle: string;
  viewWidth: number;
  viewHeight: number;
  aspectClass: string;
  panelWidthClass: string;
  differences: DifferenceTarget[];
}

export const SPOTDIFF_STAGES: Record<SpotDiffStageId, SpotDiffStageMeta> = {
  cafe: {
    id: 'cafe',
    title: 'Sirkuit Mandalika Pertamina',
    subtitle: 'Temukan 15 perbedaan di Sirkuit Internasional Pertamina Mandalika saat balapan berlangsung.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'atap_tribun_utama', label: 'Spanduk Atap Tribun Utama MANDALIKA', cx: 1121, cy: 338, r: 215 },
      { id: 'drone_langit', label: 'Drone Kamera di Langit Tengah Atas', cx: 1723, cy: 188, r: 120 },
      { id: 'burung_langit', label: 'Jumlah Burung di Langit Kanan Atas', cx: 2430, cy: 205, r: 105 },
      { id: 'bendera_race_control', label: 'Bendera Merah Putih Atap Race Control', cx: 2186, cy: 230, r: 95 },
      { id: 'tenda_putih_pit', label: 'Jumlah Tenda Putih Kerucut Belakang Pit', cx: 1531, cy: 604, r: 105 },
      { id: 'skuter_biru_pit', label: 'Skuter Biru di Samping Garasi Pit', cx: 1046, cy: 757, r: 75 },
      { id: 'safety_car', label: 'Warna Mobil Safety Car (Merah / Kuning)', cx: 2063, cy: 915, r: 145 },
      { id: 'tenda_merchandise', label: 'Tulisan Tenda MERCHANDISE / SOUVENIR', cx: 2446, cy: 815, r: 135 },
      { id: 'spanduk_mypertamina', label: 'Spanduk Pembatas MyPERTAMINA / PERTAMAX', cx: 1380, cy: 970, r: 72 },
      { id: 'motor_pembalap_depan', label: 'Motor & Pembalap Terdepan (46 / 88)', cx: 1503, cy: 1268, r: 125 },
      { id: 'payung_grid_girl', label: 'Warna Payung Grid Girl (Merah / Biru)', cx: 1562, cy: 1052, r: 80 },
      { id: 'bendera_marshal', label: 'Warna Bendera Marshal (Hijau / Kuning)', cx: 2374, cy: 1099, r: 85 },
      { id: 'kameramen_panggung', label: 'Kameramen di Panggung Kayu Kiri Bawah', cx: 345, cy: 1215, r: 115 },
      { id: 'marshal_luar_pagar', label: 'Petugas Marshal di Luar Pagar Kiri', cx: 138, cy: 1140, r: 95 },
      { id: 'traffic_cone_kerb', label: 'Kerucut Jingga di Kerb Belokan Kiri', cx: 346, cy: 998, r: 65 },
    ],
  },
  conservatory: {
    id: 'conservatory',
    title: 'Terminal BBM Pesisir',
    subtitle: 'Temukan 15 perbedaan di area SPBU Pertamina yang cerah dan ramai.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'apar_air_angin', label: 'Tabung APAR Kuning di Air & Angin', cx: 112, cy: 1305, r: 75 },
      { id: 'sign_masuk_keluar', label: 'Rambu Arah & Tulisan MASUK/KELUAR', cx: 475, cy: 1245, r: 95 },
      { id: 'bicycle_color', label: 'Warna Sepeda di Pulau Rumput', cx: 863, cy: 1294, r: 120 },
      { id: 'tanker_bahan_bakar', label: 'Tulisan Tangki Truk Merah', cx: 530, cy: 866, r: 145 },
      { id: 'pillar_number_1_4', label: 'Angka Pompa Tiang Kiri (1 / 4)', cx: 782, cy: 718, r: 58 },
      { id: 'car_front_emblem', label: 'Logo Depan Mobil Merah', cx: 815, cy: 1095, r: 50 },
      { id: 'attendant_cap', label: 'Topi Merah Petugas Wanita', cx: 1225, cy: 942, r: 75 },
      { id: 'canopy_pertamina', label: 'Tulisan PERTAMINA di Kanopi Tengah', cx: 1308, cy: 385, r: 140 },
      { id: 'sky_birds', label: 'Jumlah Burung di Langit Tengah', cx: 1535, cy: 215, r: 105 },
      { id: 'pump2_fuel_label', label: 'Tulisan PERTAMAX / PERTALITE Tiang 2', cx: 1625, cy: 696, r: 75 },
      { id: 'motorcycle_and_nozzle', label: 'Motor & Petugas Pompa 2', cx: 1708, cy: 1056, r: 175 },
      { id: 'bright_store_cafe', label: 'Papan BRIGHT STORE / BRIGHT CAFE', cx: 2006, cy: 725, r: 80 },
      { id: 'pedestrian_jacket', label: 'Warna Jaket Pejalan Kaki Toko', cx: 2147, cy: 955, r: 80 },
      { id: 'pasti_pas_totem', label: 'Maskot PASTI PAS di Totem Kanan', cx: 2420, cy: 215, r: 155 },
      { id: 'flower_bed_right', label: 'Bunga di Taman Sudut Kanan Bawah', cx: 2495, cy: 1125, r: 155 },
    ],
  },
  observatory: {
    id: 'observatory',
    title: 'SPBU Senja Pertamina',
    subtitle: 'Temukan 13 perbedaan di SPBU Pertamina saat matahari terbenam.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'birds_sky', label: 'Kawanan Burung di Langit Kiri', cx: 662, cy: 186, r: 100 },
      { id: 'canopy_logo_red', label: 'Bagian Merah Logo Kanopi', cx: 1394, cy: 310, r: 80 },
      { id: 'mypertamina_banner', label: 'Spanduk MyPertamina di Kanopi', cx: 866, cy: 540, r: 180 },
      { id: 'bright_store_icon', label: 'Ikon Papan Bright Store', cx: 668, cy: 698, r: 60 },
      { id: 'atm_icon', label: 'logo atm', cx: 880, cy: 767, r: 60 },
      { id: 'price_turbo', label: 'Harga Pertamax Turbo di Totem', cx: 334, cy: 678, r: 70 },
      { id: 'totem_open_24h', label: 'Teks Buka 24 Jam & Jam Totem', cx: 276, cy: 1000, r: 60 },
      { id: 'label_jam', label: 'jam 17.35/18.10', cx: 276, cy: 1140, r: 65 },
      { id: 'sidewalk_cat', label: 'Kucing Oranye di Trotoar', cx: 764, cy: 1396, r: 95 },
      { id: 'green_rider_jacket', label: 'Warna Jaket Pengendara Motor', cx: 822, cy: 1016, r: 75 },
      { id: 'red_scooter_box', label: 'Kotak Bagasi Motor Merah', cx: 1010, cy: 1064, r: 90 },
      { id: 'fire_extinguisher', label: 'Tabung APAR Beroda Pompa 1', cx: 1444, cy: 1156, r: 120 },
      { id: 'car_roofbox', label: 'Roof Box di Atap Mobil Putih', cx: 1568, cy: 888, r: 105 },
      { id: 'pickup_cargo', label: 'Muatan Kardus di Pikap Biru', cx: 2002, cy: 912, r: 95 },
      { id: 'tanker_truck_05', label: 'Nomor 05 & Teks Truk Tangki', cx: 2450, cy: 860, r: 105 },
    ],
  },
  spbu_sawah: {
    id: 'spbu_sawah',
    title: 'SPBU Siang Cerah',
    subtitle: 'Temukan 15 perbedaan di SPBU Pertamina pada siang hari yang cerah.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'sky_bird_left', label: 'Burung Terbang di Langit Kiri', cx: 182, cy: 138, r: 70 },
      { id: 'kite_right', label: 'Layang-Layang di Langit Kanan', cx: 2410, cy: 214, r: 105 },
      { id: 'totem_promo', label: 'Banner PROMO di Papan Totem', cx: 418, cy: 832, r: 78 },
      { id: 'totem_clock_1015', label: 'Jam Digital 10:15 di Totem', cx: 404, cy: 696, r: 52 },
      { id: 'bright_store_cart', label: 'Ikon Keranjang Papan Bright Store', cx: 658, cy: 724, r: 65 },
      { id: 'bicycle_atm', label: 'Sepeda di Samping Mesin ATM', cx: 56, cy: 1002, r: 80 },
      { id: 'no_smoking_sign', label: 'Papan Dilarang Merokok Trotoar Kiri', cx: 380, cy: 1260, r: 135 },
      { id: 'mypertamina_banner', label: 'Spanduk MyPertamina di Atap Kanopi', cx: 1700, cy: 520, r: 195 },
      { id: 'cctv_camera', label: 'Kamera CCTV di Pilar Tengah', cx: 1422, cy: 552, r: 65 },
      { id: 'red_scooter_box', label: 'Boks Bagasi Hitam Motor Merah', cx: 1042, cy: 1022, r: 58 },
      { id: 'fire_extinguisher', label: 'Tabung APAR Dekat Pilar Kiri', cx: 945, cy: 1110, r: 58 },
      { id: 'car_roofrack', label: 'Rak Atap di Atas Mobil Putih', cx: 2054, cy: 910, r: 145 },
      { id: 'traffic_cone', label: 'Kerucut Lalu Lintas', cx: 708, cy: 1350, r: 95 },
      { id: 'traffic_cone_2', label: 'kerucut depan mobil', cx: 2054, cy: 1180, r: 90 },
      { id: 'tanker_number_08', label: 'Nomor 08 di Depan Truk Tangki', cx: 2496, cy: 950, r: 65 },
    ],
  },
  spbu_kincir: {
    id: 'spbu_kincir',
    title: 'SPBU Antrean Ramai',
    subtitle: 'Temukan 15 perbedaan di SPBU Pertamina yang sedang ramai antrean.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'airplane_sky', label: 'Pesawat Terbang di Langit Kanan', cx: 2108, cy: 87, r: 105 },
      { id: 'birds_left', label: 'Burung Terbang di Langit Kiri Atas', cx: 544, cy: 120, r: 95 },
      { id: 'mypertamina_canopy', label: 'Spanduk MyPERTAMINA Kanopi Kanan', cx: 1942, cy: 500, r: 125 },
      { id: 'musholla_front_sign', label: 'Papan MUSHOLA di Depan Musholla', cx: 1346, cy: 339, r: 75 },
      { id: 'patio_sign', label: 'Papan Larangan / Tong Sampah Toko', cx: 595, cy: 501, r: 65 },
      { id: 'terima_kasih_sign', label: 'Papan Tulisan Taman Kiri ATM', cx: 87, cy: 605, r: 75 },
      { id: 'totem_price', label: 'Angka Harga di Papan Totem', cx: 335, cy: 1055, r: 62 },
      { id: 'totem_promo', label: 'Stiker Kuning PROMO di Totem', cx: 300, cy: 1224, r: 95 },
      { id: 'yellow_arrow_and_sign', label: 'Panah Kuning & Rambu Dilarang Merokok', cx: 742, cy: 1302, r: 85, },
      { id: 'dont_smoking', label: 'rambu dilarang merokok', cx: 560, cy: 1310, r: 85, },
      { id: 'mushola_arrow_sign', label: 'Papan Arah MUSHOLA Dekat Pilar 1', cx: 956, cy: 941, r: 85 },
      { id: 'scooter_black_box', label: 'Boks Belakang Motor Merah', cx: 1130, cy: 1155, r: 60 },
      { id: 'red_car_cone', label: 'Kerucut Oranye Dekat Mobil Merah', cx: 1486, cy: 1148, r: 65 },
      { id: 'red_car_roof_cargo', label: 'Rak & Barang Atap Mobil Merah', cx: 1505, cy: 906, r: 90 },
      { id: 'tanker_barrier_cones', label: 'Pagar Pembatas & Kerucut Truk Tangki', cx: 2402, cy: 552, r: 165 },
    ],
  },
  spbu_dermaga: {
    id: 'spbu_dermaga',
    title: 'SPBU Dermaga Nelayan',
    subtitle: 'Temukan 15 perbedaan di dermaga kapal tanker dan terminal BBM Pertamina.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'seagulls', label: 'Burung Camar di Langit Kiri Atas', cx: 315, cy: 325, r: 155 },
      { id: 'airplane_sky', label: 'Pesawat di Langit Kanan Atas', cx: 2322, cy: 182, r: 105 },
      { id: 'ship_flag', label: 'Bendera Pertamina di Tiang Kapal', cx: 604, cy: 324, r: 70 },
      { id: 'safety_sign', label: 'Papan Rambu Utamakan Keselamatan', cx: 656, cy: 1122, r: 115 },
      { id: 'lifebuoy', label: 'Pelampung di Pagar Dermaga Kiri', cx: 314, cy: 1268, r: 105 },
      { id: 'dock_cat', label: 'Kucing Oranye di Lantai Dermaga', cx: 1478, cy: 1265, r: 60 },
      { id: 'second_worker', label: 'Petugas Dermaga Kedua (Papan Jalan)', cx: 980, cy: 1165, r: 85 },
      { id: 'traffic_cone', label: 'Kerucut Lalu Lintas Dekat Pipa', cx: 955, cy: 1350, r: 75 },
      { id: 'yellow_arrow', label: 'Markah Panah Kuning di Lantai', cx: 1374, cy: 1175, r: 65 },
      { id: 'wheeled_apar', label: 'Tabung APAR Beroda Dekat Palet', cx: 1758, cy: 1382, r: 105 },
      { id: 'truck_number_08', label: 'Nomor 08 di Pintu Truk Tangki', cx: 2182, cy: 1180, r: 65 },
      { id: 'crane_hazard_tape', label: 'Pita Pengaman Kaki Derek Kuning', cx: 1288, cy: 712, r: 75 },
      { id: 'tugboat', label: 'Kapal Tunda di Laut Kiri', cx: 164, cy: 734, r: 160 },
      { id: 'bicycle', label: 'Sepeda Dekat Pos Satpam', cx: 1846, cy: 840, r: 65 },
      { id: 'tank_t01', label: 'Tulisan PERTAMINA T-01 di Tangki', cx: 2060, cy: 616, r: 75 },
    ],
  },
  spbu_jembatan: {
    id: 'spbu_jembatan',
    title: 'Anjungan Pertamina PHE-01',
    subtitle: 'Temukan 15 perbedaan di anjungan lepas pantai Pertamina PHE-01.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'flare_fire', label: 'Api Flare (Kiri Atas)', cx: 215, cy: 423, r: 80 },
      { id: 'horizon_ship_bird', label: 'Kapal & Burung di Cakrawala Kiri', cx: 510, cy: 335, r: 80 },
      { id: 'indonesia_flag', label: 'Bendera Merah Putih (Tengah Atas)', cx: 1300, cy: 310, r: 60 },
      { id: 'radar_antena', label: 'Radar', cx: 1050, cy: 320, r: 60 },
      { id: 'worker_upper', label: 'pekera deck atas', cx: 1050, cy: 570, r: 80 },
      { id: 'tulisan_pertamina', label: 'tulisan pertamina utama', cx: 1300, cy: 750, r: 110 },
      { id: 'container', label: 'kontainer kuning', cx: 1850, cy: 700, r: 90},
      { id: 'Helicopter', label: 'helicopter', cx: 2150, cy: 460, r: 130 },
      { id: 'pekerja_dekat_kontainer', label: 'pekerja dekat kontainer', cx: 1690, cy: 780, r: 90},
      { id: 'boat_penyelamat', label: 'boat penyelamat', cx: 1410, cy: 1100, r: 110 },
      { id: 'plat_k3', label: 'plat k3', cx: 1200, cy: 1150, r: 80 },
      { id: 'worker_ditangga', label: 'pekerja di tangga', cx: 1000, cy: 1170, r: 95 },
      { id: 'boat_blue/red', label: 'kapal beda warna', cx: 2150, cy: 1280, r: 170 },
      { id: 'tong_minyak_merah', label: 'tong merah di kapal', cx: 2430, cy: 1160, r: 90 },
      { id: 'pelampung_penyelamat', label: 'pelampung penyelamat', cx: 700, cy: 1440, r: 80 },
    ],
  },
  spbu_bandara: {
    id: 'spbu_bandara',
    title: 'SPBU Bandara Aviation',
    subtitle: 'Temukan 15 perbedaan di acara Pertamina Makassar Marathon di Pantai Losari.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'drone_langit', label: 'Drone di Langit Tengah Atas', cx: 1827, cy: 293, r: 105 },
      { id: 'burung_langit', label: 'Burung di Langit Atas', cx: 1689, cy: 131, r: 95 },
      { id: 'bendera_pantai', label: 'Bendera Merah Putih Tepi Pantai', cx: 2028, cy: 311, r: 80 },
      { id: 'timer_digital', label: 'Angka Timer Digital (01:24:15 / 01:38:40)', cx: 1146, cy: 488, r: 55 },
      { id: 'gapura_marathon', label: 'Teks Gapura MAKASSAR MARATHON', cx: 1103, cy: 635, r: 90 },
      { id: 'tenda_medali', label: 'Teks Tenda FINISHER MEDAL / MEDAL STATION', cx: 1927, cy: 699, r: 80 },
      { id: 'maskot_pertamina', label: 'Maskot Merah Pertamina Kanan Tengah', cx: 2139, cy: 842, r: 135 },
      { id: 'papan_bright_cafe', label: 'Papan Nama BRIGHT CAFE / BRIGHT MART', cx: 2513, cy: 716, r: 105 },
      { id: 'spanduk_pagar', label: 'Spanduk Pagar PERTAMINA / PERTAMAX', cx: 2135, cy: 1176, r: 105 },
      { id: 'bendera_penonton', label: 'Bendera di Tangan Penonton Kanan Bawah', cx: 1935, cy: 1294, r: 85 },
      { id: 'nomor_pelari_merah', label: 'Nomor Dada Pelari Baju Merah (1024 / 2088)', cx: 1420, cy: 1211, r: 210 },
      { id: 'meja_minuman', label: 'Teks Meja WATER / ISOTONIC STATION', cx: 529, cy: 1338, r: 95 },
      { id: 'drum_panggung', label: 'Set Drum di Panggung Acara Kiri Atas', cx: 360, cy: 540, r: 105 },
      { id: 'palang_pos_medis', label: 'Palang Merah Tenda POS MEDIS', cx: 173, cy: 767, r: 70 },
      { id: 'tempat_sampah_hijau', label: 'Tempat Sampah Hijau di Kiri Bawah', cx: 93, cy: 1232, r: 115 },
    ],
  },
  tbbm_sulawesi: {
    id: 'tbbm_sulawesi',
    title: 'Terminal BBM Sulawesi',
    subtitle: 'Temukan 15 perbedaan di area Terminal BBM Sulawesi Pertamina.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'drone_langit', label: 'Drone di Langit Kiri Atas', cx: 902, cy: 258, r: 105 },
      { id: 'tulisan_tangki_sulawesi', label: 'Sub-Tulisan TERMINAL BBM SULAWESI Tangki', cx: 535, cy: 545, r: 95 },
      { id: 'windsock_tiang', label: 'Windsock Merah-Putih di Tiang Kiri', cx: 374, cy: 662, r: 72 },
      { id: 'lemari_apar', label: 'Jumlah Tabung APAR di Lemari Kiri', cx: 252, cy: 912, r: 68 },
      { id: 'sepeda_motor_merah', label: 'Sepeda Motor Merah Dekat Taman Bunga', cx: 796, cy: 1336, r: 110 },
      { id: 'pekerja_tangga_pipa', label: 'Pekerja di Atas Tangga Jalur Pipa Tengah', cx: 921, cy: 862, r: 105 },
      { id: 'logo_truk_tangki_putih', label: 'Logo PERTAMINA di Truk Tangki Putih', cx: 1483, cy: 895, r: 90 },
      { id: 'rambu_k3_depan', label: 'Rambu K3 / Peringatan Kuning Pagar Depan', cx: 1450, cy: 1302, r: 125 },
      { id: 'tulisan_kantor_adat', label: 'Tulisan Gedung KANTOR TERMINAL / UTAMA', cx: 2077, cy: 688, r: 95 },
      { id: 'bendera_depan_kantor', label: 'Bendera Merah Putih di Depan Kantor', cx: 2333, cy: 678, r: 80 },
      { id: 'petugas_satpam', label: 'Petugas Satpam di Depan Pos Penjagaan', cx: 1994, cy: 1250, r: 95 },
      { id: 'sepeda_pos_satpam', label: 'Sepeda di Samping Pos Penjagaan', cx: 2200, cy: 1246, r: 95 },
      { id: 'gerobak_trotoar', label: 'Gerobak Kayu di Trotoar Kanan Bawah', cx: 2505, cy: 1115, r: 145 },
      { id: 'perahu_layar_kecil', label: 'Perahu Layar Kecil di Laut Tengah Atas', cx: 1673, cy: 428, r: 70 },
      { id: 'pipa_atap_damkar', label: 'Selang Merah Atap Mobil Damkar Kiri', cx: 210, cy: 1068, r: 75 },
    ],
  },
  spbu_nelayan: {
    id: 'spbu_nelayan',
    title: 'SPBU Dermaga Senja',
    subtitle: 'Temukan 15 perbedaan di SPBU Nelayan pesisir saat senja.',
    viewWidth: 2688,
    viewHeight: 1512,
    aspectClass: 'aspect-[16/9]',
    panelWidthClass:
      'w-[min(calc(100cqw_-_4px),calc((100cqh_-_76px)/2*16/9))] landscape:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))] lg:w-[min(calc((100cqw_-_28px)/2),calc((100cqh_-_34px)*16/9))]',
    differences: [
      { id: 'kawanan_burung', label: 'Kawanan Burung di Langit Kanan Atas', cx: 2248, cy: 298, r: 165 },
      { id: 'bendera_pinisi', label: 'Bendera Merah Putih pada Kapal Pinisi', cx: 1572, cy: 466, r: 65 },
      { id: 'tulisan_kanopi_pertamina', label: 'Tulisan PERTAMINA pada Kanopi SPBU', cx: 1121, cy: 684, r: 85 },
      { id: 'truk_tangki_dermaga', label: 'Truk Tangki Pertamina di Tepi Dermaga', cx: 1414, cy: 818, r: 120 },
      { id: 'perahu_kayu_dermaga', label: 'Perahu Kayu di Dermaga Kecil SPBU', cx: 1218, cy: 965, r: 105 },
      { id: 'tiang_lampu_lentera', label: 'Tiang Lampu Lentera Ujung Dermaga', cx: 2307, cy: 790, r: 120 },
      { id: 'perahu_cadik_dermaga', label: 'Perahu Cadik di Samping Dermaga Kanan', cx: 2318, cy: 1205, r: 185 },
      { id: 'kucing_peti_ikan', label: 'Kucing & Tumpukan Peti Ikan Dermaga', cx: 1454, cy: 1251, r: 110 },
      { id: 'becak_depan_warung', label: 'Becak Merah di Depan Warung Rumbia', cx: 247, cy: 1289, r: 130 },
      { id: 'tandan_pisang_warung', label: 'Tandan Pisang Kiri di Depan Warung', cx: 161, cy: 1045, r: 70 },
      { id: 'wanita_baju_merah_muda', label: 'Wanita Baju Merah Muda Dekat Totem', cx: 473, cy: 1183, r: 85 },
      { id: 'totem_logo_harga', label: 'Logo & Daftar Harga pada Totem SPBU', cx: 501, cy: 883, r: 125 },
      { id: 'anak_kecil_kuning', label: 'Anak Kecil Baju Kuning Belakang Motor', cx: 764, cy: 1125, r: 52 },
      { id: 'motor_di_jalan', label: 'Warna Sepeda Motor di Jalan (Merah / Hijau)', cx: 642, cy: 1135, r: 62 },
      { id: 'motor_area_pompa', label: 'Warna Motor di Area Pompa (Merah / Hijau)', cx: 839, cy: 975, r: 78 },
    ],
  },
};

export const STAGE_ORDER: SpotDiffStageId[] = [
  'cafe',
  'conservatory',
  'observatory',
  'spbu_sawah',
  'spbu_kincir',
  'spbu_dermaga',
  'spbu_jembatan',
  'spbu_bandara',
  'tbbm_sulawesi',
  'spbu_nelayan',
];

export const TOTAL_SPOTDIFF_DIFFERENCES = STAGE_ORDER.reduce(
  (sum, id) => sum + SPOTDIFF_STAGES[id].differences.length,
  0,
);

export const MAX_SINGLE_STAGE_DIFFERENCES = Math.max(
  ...STAGE_ORDER.map((id) => SPOTDIFF_STAGES[id].differences.length),
);

export const STAGE_IMAGE_PAIRS: Record<
  SpotDiffStageId,
  { original: string; modified: string }
> = {
  cafe: {
    original: '/assets/games/odins-eye/cafe_orig.webp',
    modified: '/assets/games/odins-eye/cafe_mod.webp',
  },
  conservatory: {
    original: '/assets/games/odins-eye/conservatory_orig.webp',
    modified: '/assets/games/odins-eye/conservatory_mod.webp',
  },
  observatory: {
    original: '/assets/games/odins-eye/observatory_orig.webp',
    modified: '/assets/games/odins-eye/observatory_mod.webp',
  },
  spbu_sawah: {
    original: '/assets/games/odins-eye/spbu_sawah_orig.webp',
    modified: '/assets/games/odins-eye/spbu_sawah_mod.webp',
  },
  spbu_kincir: {
    original: '/assets/games/odins-eye/spbu_kincir_orig.webp',
    modified: '/assets/games/odins-eye/spbu_kincir_mod.webp',
  },
  spbu_dermaga: {
    original: '/assets/games/odins-eye/spbu_dermaga_orig.webp',
    modified: '/assets/games/odins-eye/spbu_dermaga_mod.webp',
  },
  spbu_jembatan: {
    original: '/assets/games/odins-eye/spbu_jembatan_orig.webp',
    modified: '/assets/games/odins-eye/spbu_jembatan_mod.webp',
  },
  spbu_bandara: {
    original: '/assets/games/odins-eye/spbu_bandara_orig.webp',
    modified: '/assets/games/odins-eye/spbu_bandara_mod.webp',
  },
  tbbm_sulawesi: {
    original: '/assets/games/odins-eye/tbbm_sulawesi_orig.webp',
    modified: '/assets/games/odins-eye/tbbm_sulawesi_mod.webp',
  },
  spbu_nelayan: {
    original: '/assets/games/odins-eye/spbu_nelayan_orig.webp',
    modified: '/assets/games/odins-eye/spbu_nelayan_mod.webp',
  },
};

const STAGE_ROTATION_STORAGE_KEY = 'sebuse_odins_eye_stage_rotation_v1';

interface StoredStageRotation {
  queue: SpotDiffStageId[];
  lastStageId?: SpotDiffStageId;
}

let memoryRotationFallback: StoredStageRotation = { queue: [] };

function shuffleStageIds(excludeFirst?: SpotDiffStageId): SpotDiffStageId[] {
  const copy = [...STAGE_ORDER];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (excludeFirst && copy.length > 1 && copy[0] === excludeFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    const tmp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = tmp;
  }
  return copy;
}

function readRotationState(): StoredStageRotation {
  let state: StoredStageRotation = memoryRotationFallback;
  try {
    const raw = localStorage.getItem(STAGE_ROTATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredStageRotation>;
      if (parsed && Array.isArray(parsed.queue)) {
        const validQueue = parsed.queue.filter((id): id is SpotDiffStageId =>
          STAGE_ORDER.includes(id),
        );
        const validLast =
          parsed.lastStageId && STAGE_ORDER.includes(parsed.lastStageId)
            ? parsed.lastStageId
            : undefined;
        state = { queue: validQueue, lastStageId: validLast };
      }
    }
  } catch {
    // Ignore storage read error
  }
  return state;
}

function writeRotationState(nextState: StoredStageRotation): void {
  memoryRotationFallback = nextState;
  try {
    localStorage.setItem(STAGE_ROTATION_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write error
  }
}

export function peekNextSpotDiffStage(): SpotDiffStageId {
  const state = readRotationState();
  let queue = [...state.queue];
  if (queue.length === 0) {
    queue = shuffleStageIds(state.lastStageId);
    writeRotationState({ queue, lastStageId: state.lastStageId });
  } else if (queue[0] === state.lastStageId && queue.length > 1) {
    const first = queue[0];
    queue[0] = queue[1];
    queue[1] = first;
    writeRotationState({ queue, lastStageId: state.lastStageId });
  }
  return queue[0];
}

export function pickNextSpotDiffStage(): SpotDiffStageId {
  const state = readRotationState();
  let queue = [...state.queue];
  if (queue.length === 0) {
    queue = shuffleStageIds(state.lastStageId);
  } else if (queue[0] === state.lastStageId && queue.length > 1) {
    const first = queue[0];
    queue[0] = queue[1];
    queue[1] = first;
  }

  const nextStage = queue[0];
  writeRotationState({
    queue: queue.slice(1),
    lastStageId: nextStage,
  });
  return nextStage;
}

const decodedImageCache = new Map<string, HTMLImageElement>();
const readyImageUrls = new Set<string>();

function preloadImageUrl(src: string): Promise<void> {
  if (readyImageUrls.has(src)) return Promise.resolve();

  const existing = decodedImageCache.get(src);
  if (existing) {
    if (existing.complete && existing.naturalWidth > 0) {
      readyImageUrls.add(src);
      return Promise.resolve();
    }
  }

  return new Promise((resolve) => {
    const img = existing ?? new Image();
    img.decoding = 'async';
    decodedImageCache.set(src, img);

    const finalize = () => {
      readyImageUrls.add(src);
      resolve();
    };

    const onLoaded = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    };

    img.addEventListener('load', onLoaded, { once: true });
    img.addEventListener('error', () => resolve(), { once: true });

    if (!existing) {
      img.src = src;
    }
    if (img.complete && img.naturalWidth > 0) {
      onLoaded();
    }
  });
}

export async function preloadSpotDiffStage(stageId: SpotDiffStageId): Promise<void> {
  const pair = STAGE_IMAGE_PAIRS[stageId];
  if (!pair) return;
  await Promise.all([preloadImageUrl(pair.original), preloadImageUrl(pair.modified)]);
}

export async function preloadAllSpotDiffStages(
  priorityFirst?: SpotDiffStageId,
): Promise<void> {
  const ordered = priorityFirst
    ? [priorityFirst, ...STAGE_ORDER.filter((id) => id !== priorityFirst)]
    : [...STAGE_ORDER];

  for (const id of ordered) {
    await preloadSpotDiffStage(id);
  }
}

interface SceneProps {
  stageId: SpotDiffStageId;
  variant: 'original' | 'modified';
}

export function SpotDiffSceneSvg({ stageId, variant }: SceneProps) {
  const pair = STAGE_IMAGE_PAIRS[stageId];
  const src = variant === 'original' ? pair.original : pair.modified;
  const [loadedSrc, setLoadedSrc] = useState<string | null>(() =>
    readyImageUrls.has(src) ? src : null,
  );

  const loaded = readyImageUrls.has(src) || loadedSrc === src;

  return (
    <div className="relative h-full w-full bg-[#0A3642]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-[#0E4656]"
        />
      )}
      <img
        key={src}
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="sync"
        fetchPriority="high"
        onLoad={() => {
          readyImageUrls.add(src);
          setLoadedSrc(src);
        }}
        className={`h-full w-full object-fill select-none block transition-opacity duration-150 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
