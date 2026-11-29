// review text written by clients stays exactly as written (en-runtime must not touch it)
module.exports = { replace: [[/<p class="jtr-text">/, '<p class="jtr-text" data-no-en>'], [/<div class="jtr-reply">/, '<div class="jtr-reply" data-no-en>']] };
