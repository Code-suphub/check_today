const text = '特殊字符：!@#$%^&*()_+-=[]{}|;:,.<>?';
console.log('Full text:', text);
console.log('Length:', text.length);
console.log('Array.from length:', Array.from(text).length);
console.log('First 10 chars:', Array.from(text).slice(0, 10).join(''));
console.log('First 10 chars with ...:', Array.from(text).slice(0, 10).join('') + '...');