// review text written by clients stays exactly as written (en-runtime must not touch it)
module.exports = { replace: [[/<p class="jtr-text\$\{/, '<p data-no-en class="jtr-text${'], [/<div class="jtr-reply">/, '<div class="jtr-reply" data-no-en>']] };
