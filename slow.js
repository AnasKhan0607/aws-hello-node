// A scheduled job that never finishes, so the drill can watch its deadline stop it.
console.log('slow: running past my deadline on purpose');
setInterval(() => console.log('slow: still here'), 10000);
