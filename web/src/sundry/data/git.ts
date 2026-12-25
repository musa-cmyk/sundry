/** Contekan Git yang ditulis sendiri untuk Olahin: disusun menurut keperluan, bukan nama perintah. */
export const GIT: { id: string; en: string; isi: [perintah: string, id: string, en: string][] }[] = [
  { id: 'Mulai', en: 'Getting started', isi: [
    ['git config --global user.name "Nama Anda"', 'Kenalkan nama Anda, cukup sekali', 'Set your name, just once'],
    ['git config --global user.email "email@contoh.id"', 'Kenalkan email Anda, cukup sekali', 'Set your email, just once'],
    ['git init', 'Jadikan folder ini proyek Git', 'Turn this folder into a Git project'],
    ['git clone ALAMAT', 'Ambil proyek dari internet ke komputer', 'Copy a project from the internet'] ] },
  { id: 'Simpan pekerjaan', en: 'Save your work', isi: [
    ['git status', 'Lihat berkas mana yang berubah', 'See which files changed'],
    ['git diff', 'Lihat apa saja yang berubah di dalamnya', 'See what changed inside them'],
    ['git add NAMA_BERKAS', 'Pilih satu berkas untuk disimpan', 'Pick one file to save'],
    ['git add -A', 'Pilih semua yang berubah', 'Pick everything that changed'],
    ['git commit -m "Pesan"', 'Simpan yang sudah dipilih, dengan pesan', 'Save what you picked, with a message'],
    ['git commit --amend', 'Perbaiki simpanan terakhir yang belum dikirim', 'Fix the last save before it is pushed'] ] },
  { id: 'Kirim dan ambil', en: 'Send and receive', isi: [
    ['git push', 'Kirim simpanan ke internet', 'Send your saves to the internet'],
    ['git push -u origin NAMA_CABANG', 'Kirim cabang baru untuk pertama kali', 'Send a new branch for the first time'],
    ['git pull', 'Ambil dan gabungkan pekerjaan terbaru', 'Get and merge the latest work'],
    ['git fetch', 'Ambil kabar terbaru tanpa menggabungkannya', 'Get the latest news without merging'],
    ['git remote -v', 'Lihat alamat proyek di internet', 'See where the project lives online'] ] },
  { id: 'Cabang', en: 'Branches', isi: [
    ['git branch', 'Lihat semua cabang di komputer ini', 'List the branches here'],
    ['git switch -c NAMA_CABANG', 'Buat cabang baru lalu pindah ke sana', 'Make a branch and move to it'],
    ['git switch NAMA_CABANG', 'Pindah ke cabang lain', 'Move to another branch'],
    ['git merge NAMA_CABANG', 'Gabungkan cabang itu ke cabang sekarang', 'Merge that branch into this one'],
    ['git merge --abort', 'Batalkan penggabungan yang bentrok', 'Give up on a merge with conflicts'],
    ['git branch -d NAMA_CABANG', 'Hapus cabang yang sudah digabungkan', 'Delete a branch that is already merged'] ] },
  { id: 'Lihat riwayat', en: 'Look back', isi: [
    ['git log --oneline --graph', 'Riwayat singkat, satu baris per simpanan', 'Short history, one line per save'],
    ['git show KODE', 'Lihat isi satu simpanan', 'See what one save contains'],
    ['git blame NAMA_BERKAS', 'Lihat siapa yang terakhir mengubah tiap baris', 'See who last changed each line'],
    ['git log -S "kata"', 'Cari kapan sebuah kata muncul atau hilang', 'Find when a word appeared or went away'] ] },
  { id: 'Batalkan', en: 'Undo', isi: [
    ['git restore --staged NAMA_BERKAS', 'Batal memilih berkas, isinya tetap', 'Unpick a file, keep its content'],
    ['git revert KODE', 'Balikkan satu simpanan dengan simpanan baru. Aman untuk yang sudah dikirim', 'Reverse a save with a new one. Safe after pushing'],
    ['git reset --soft HEAD~1', 'Buka lagi simpanan terakhir, perubahannya tetap ada', 'Reopen the last save, keeping the changes'],
    ['git restore NAMA_BERKAS', 'HATI-HATI: buang perubahan yang belum disimpan di berkas ini', 'CAREFUL: throws away unsaved changes in this file'],
    ['git reset --hard HEAD', 'HATI-HATI: buang semua perubahan yang belum disimpan', 'CAREFUL: throws away every unsaved change'],
    ['git reflog', 'Cari simpanan yang terasa hilang', 'Find saves that seem lost'] ] },
  { id: 'Titip sebentar dan tandai versi', en: 'Set aside and tag', isi: [
    ['git stash', 'Titipkan perubahan sebentar, folder jadi bersih', 'Set changes aside, leaving a clean folder'],
    ['git stash pop', 'Ambil lagi titipan terakhir', 'Bring back the last set-aside changes'],
    ['git tag v1.0.0', 'Tandai titik ini sebagai versi 1.0.0', 'Mark this point as version 1.0.0'],
    ['git push --tags', 'Kirim semua tanda versi', 'Send all version tags'] ] }
];
/** Contekan regex singkat, juga ditulis sendiri. */
export const REGEX: [string, string, string][] = [
  ['.', 'Satu huruf apa saja', 'Any one character'], ['\\d', 'Satu angka', 'One digit'], ['\\w', 'Huruf, angka, atau garis bawah', 'Letter, digit or underscore'], ['\\s', 'Spasi, tab, atau baris baru', 'Space, tab or new line'],
  ['[abc]', 'Salah satu dari a, b, atau c', 'One of a, b or c'], ['[^abc]', 'Selain a, b, dan c', 'Anything but a, b and c'], ['[a-z]', 'Satu huruf dari a sampai z', 'One letter from a to z'],
  ['a?', 'Ada satu atau tidak ada', 'One or none'], ['a*', 'Nol atau lebih', 'Zero or more'], ['a+', 'Satu atau lebih', 'One or more'], ['a{2,4}', 'Dua sampai empat kali', 'Two to four times'], ['a+?', 'Sesedikit mungkin', 'As few as possible'],
  ['^', 'Awal teks, atau awal baris dengan tanda m', 'Start of text, or of a line with m'], ['$', 'Akhir teks, atau akhir baris dengan tanda m', 'End of text, or of a line with m'], ['\\b', 'Batas kata', 'Edge of a word'],
  ['(abc)', 'Kelompok, bisa dipanggil dengan $1', 'Group, reused as $1'], ['(?<nama>abc)', 'Kelompok bernama', 'Named group'], ['a|b', 'a atau b', 'a or b'], ['\\.', 'Titik sungguhan, bukan huruf apa saja', 'A real dot, not any character']
];
