/**
 * 公式解析器
 * 支持数学表达式解析、变量替换、函数调用等功能
 */

class FormulaParser {
  constructor() {
    // 支持的数学函数
    this.functions = {
      // 基础函数
      abs: { func: Math.abs, argCount: 1 },
      sqrt: { func: Math.sqrt, argCount: 1 },
      pow: { func: Math.pow, argCount: 2 },
      
      // 三角函数
      sin: { func: Math.sin, argCount: 1 },
      cos: { func: Math.cos, argCount: 1 },
      tan: { func: Math.tan, argCount: 1 },
      asin: { func: Math.asin, argCount: 1 },
      acos: { func: Math.acos, argCount: 1 },
      atan: { func: Math.atan, argCount: 1 },
      
      // 对数函数
      log: { func: Math.log, argCount: 1 },
      log10: { func: Math.log10, argCount: 1 },
      log2: { func: Math.log2, argCount: 1 },
      
      // 指数函数
      exp: { func: Math.exp, argCount: 1 },
      
      // 取整函数
      floor: { func: Math.floor, argCount: 1 },
      ceil: { func: Math.ceil, argCount: 1 },
      round: { func: Math.round, argCount: 1 },
      
      // 最值函数
      max: { func: Math.max, argCount: -1 }, // -1表示可变参数
      min: { func: Math.min, argCount: -1 }
    };
    
    // 数学常数
    this.constants = {
      PI: Math.PI,
      E: Math.E
    };
    
    // 运算符优先级
    this.operators = {
      '+': { precedence: 1, associativity: 'left' },
      '-': { precedence: 1, associativity: 'left' },
      '*': { precedence: 2, associativity: 'left' },
      '/': { precedence: 2, associativity: 'left' },
      '^': { precedence: 3, associativity: 'right' }
    };
  }

  /**
   * 解析并计算表达式
   * @param {string} expression - 数学表达式
   * @param {Object} variables - 变量值映射
   * @returns {number} 计算结果
   */
  parse(expression, variables = {}) {
    if (!expression || typeof expression !== 'string') {
      throw new Error('Empty expression');
    }
    
    // 清理表达式
    expression = expression.trim();
    if (!expression) {
      throw new Error('Empty expression');
    }
    
    try {
      // 词法分析
      const tokens = this.tokenize(expression);
      
      // 语法分析（转换为后缀表达式）
      const postfix = this.infixToPostfix(tokens);
      
      // 计算结果
      const result = this.evaluatePostfix(postfix, variables);
      
      // 检查结果有效性
      if (!isFinite(result)) {
        if (isNaN(result)) {
          throw new Error('Invalid calculation result');
        } else {
          throw new Error('Result overflow');
        }
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * 词法分析 - 将表达式分解为token
   * @param {string} expression - 表达式
   * @returns {Array} token数组
   */
  tokenize(expression) {
    const tokens = [];
    let i = 0;
    
    while (i < expression.length) {
      const char = expression[i];
      
      // 跳过空白字符
      if (/\s/.test(char)) {
        i++;
        continue;
      }
      
      // 数字（包括小数）
      if (/\d/.test(char) || char === '.') {
        let number = '';
        while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === '.')) {
          number += expression[i];
          i++;
        }
        
        if (number === '.' || number.split('.').length > 2) {
          throw new Error(`Invalid number: ${number}`);
        }
        
        const value = parseFloat(number);
        if (isNaN(value)) {
          throw new Error(`Invalid number: ${number}`);
        }
        
        // 检查数值大小
        if (number.length > 100) {
          throw new Error('Number too large');
        }
        
        tokens.push({ type: 'number', value });
        continue;
      }
      
      // 变量名或函数名（字母开头，可包含字母、数字、下划线）
      if (/[a-zA-Z_π]/.test(char)) {
        let name = '';
        while (i < expression.length && /[a-zA-Z0-9_π]/.test(expression[i])) {
          name += expression[i];
          i++;
        }
        
        // 检查是否为常数
        if (this.constants.hasOwnProperty(name)) {
          tokens.push({ type: 'number', value: this.constants[name] });
        }
        // 检查是否为函数（通过查看后面是否有括号）
        else {
          // 跳过空白字符查看下一个字符
          let nextIndex = i;
          while (nextIndex < expression.length && /\s/.test(expression[nextIndex])) {
            nextIndex++;
          }
          
          if (nextIndex < expression.length && expression[nextIndex] === '(') {
            // 有括号，检查是否为已知函数
            if (this.functions.hasOwnProperty(name)) {
              tokens.push({ type: 'function', value: name });
            } else {
              // 未知函数
              tokens.push({ type: 'unknown_function', value: name });
            }
          } else {
            // 没有括号，当作变量处理
            tokens.push({ type: 'variable', value: name });
          }
        }
        continue;
      }
      
      // 检查多字符运算符（如++, &, |, %等）
      if (i < expression.length - 1) {
        const twoChar = expression.substr(i, 2);
        if (twoChar === '++' || twoChar === '--') {
          throw new Error(`Invalid operator: ${twoChar}`);
        }
      }
      
      // 运算符
      if (this.operators.hasOwnProperty(char)) {
        tokens.push({ type: 'operator', value: char });
        i++;
        continue;
      }
      
      // 括号
      if (char === '(' || char === ')') {
        tokens.push({ type: 'parenthesis', value: char });
        i++;
        continue;
      }
      
      // 逗号（函数参数分隔符）
      if (char === ',') {
        tokens.push({ type: 'comma', value: char });
        i++;
        continue;
      }
      
      // 检查其他无效运算符
      if (char === '&' || char === '|' || char === '%') {
        throw new Error(`Invalid operator: ${char}`);
      }
      
      // 无效字符
      throw new Error(`Invalid character: ${char}`);
    }
    
    return tokens;
  }

  /**
   * 中缀表达式转后缀表达式（调度场算法）
   * @param {Array} tokens - token数组
   * @returns {Array} 后缀表达式token数组
   */
  infixToPostfix(tokens) {
    const output = [];
    const operators = [];
    let expectOperand = true; // 期望操作数（用于检测语法错误）
    let functionArgCounts = []; // 记录函数参数个数
    
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      
      switch (token.type) {
        case 'number':
          if (!expectOperand) {
            throw new Error('Missing operator between numbers');
          }
          output.push(token);
          expectOperand = false;
          break;
          
        case 'variable':
          if (!expectOperand) {
            throw new Error('Missing operator between operands');
          }
          output.push(token);
          expectOperand = false;
          break;
          
        case 'unknown_function':
          throw new Error(`Unknown function: ${token.value}`);
          break;
          
        case 'function':
          operators.push(token);
          functionArgCounts.push(1); // 至少有一个参数
          expectOperand = true;
          break;
          
        case 'operator':
          // 处理负号
          if (token.value === '-' && expectOperand) {
            // 检查下一个token是否为数字，如果是则直接处理为负数
            if (i + 1 < tokens.length && tokens[i + 1].type === 'number') {
              const nextToken = tokens[i + 1];
              output.push({ type: 'number', value: -nextToken.value });
              i++; // 跳过下一个数字token
              expectOperand = false;
              break;
            } else {
              // 将负号转换为 0 - 的形式
              output.push({ type: 'number', value: 0 });
              operators.push(token);
              expectOperand = true;
              break;
            }
          }
          
          // 检查连续运算符
          if (i > 0 && tokens[i-1].type === 'operator') {
            throw new Error('Consecutive operators');
          }
          
          if (expectOperand && token.value !== '-') {
            throw new Error('Unexpected operator at start');
          }
          
          // 弹出优先级更高或相等的运算符
          while (operators.length > 0) {
            const top = operators[operators.length - 1];
            if (top.type !== 'operator') break;
            
            const currentOp = this.operators[token.value];
            const topOp = this.operators[top.value];
            
            if (topOp.precedence > currentOp.precedence ||
                (topOp.precedence === currentOp.precedence && currentOp.associativity === 'left')) {
              output.push(operators.pop());
            } else {
              break;
            }
          }
          
          operators.push(token);
          expectOperand = true;
          break;
          
        case 'parenthesis':
          if (token.value === '(') {
            operators.push(token);
            expectOperand = true;
          } else { // ')'
            // 检查是否为空函数调用
            if (expectOperand) {
              // 查找最近的左括号前是否有函数
              let hasFunction = false;
              for (let j = operators.length - 1; j >= 0; j--) {
                if (operators[j].type === 'parenthesis' && operators[j].value === '(') {
                  if (j > 0 && operators[j-1].type === 'function') {
                    hasFunction = true;
                    functionArgCounts[functionArgCounts.length - 1] = 0;
                  }
                  break;
                }
              }
              
              if (!hasFunction) {
                throw new Error('Empty parentheses');
              }
            }
            
            // 弹出直到左括号
            let foundLeftParen = false;
            while (operators.length > 0) {
              const op = operators.pop();
              if (op.type === 'parenthesis' && op.value === '(') {
                foundLeftParen = true;
                break;
              }
              output.push(op);
            }
            
            if (!foundLeftParen) {
              throw new Error('Mismatched parentheses');
            }
            
            // 如果栈顶是函数，弹出它并记录参数个数
            if (operators.length > 0 && operators[operators.length - 1].type === 'function') {
              const funcToken = operators.pop();
              const argCount = functionArgCounts.pop();
              funcToken.argCount = argCount;
              output.push(funcToken);
            }
            
            expectOperand = false;
          }
          break;
          
        case 'comma':
          if (expectOperand) {
            throw new Error('Unexpected comma');
          }
          
          // 增加当前函数的参数个数
          if (functionArgCounts.length > 0) {
            functionArgCounts[functionArgCounts.length - 1]++;
          }
          
          // 弹出直到左括号（但不弹出左括号）
          let foundLeftParen = false;
          while (operators.length > 0) {
            const top = operators[operators.length - 1];
            if (top.type === 'parenthesis' && top.value === '(') {
              foundLeftParen = true;
              break;
            }
            output.push(operators.pop());
          }
          
          if (!foundLeftParen) {
            throw new Error('Comma outside function call');
          }
          
          expectOperand = true;
          break;
      }
    }
    
    // 检查表达式是否完整
    if (expectOperand) {
      throw new Error('Unexpected end of expression');
    }
    
    // 弹出剩余的运算符
    while (operators.length > 0) {
      const op = operators.pop();
      if (op.type === 'parenthesis') {
        throw new Error('Mismatched parentheses');
      }
      output.push(op);
    }
    
    return output;
  }

  /**
   * 计算后缀表达式
   * @param {Array} postfix - 后缀表达式token数组
   * @param {Object} variables - 变量值映射
   * @returns {number} 计算结果
   */
  evaluatePostfix(postfix, variables) {
    const stack = [];
    
    for (const token of postfix) {
      switch (token.type) {
        case 'number':
          stack.push(token.value);
          break;
          
        case 'variable':
          if (!variables.hasOwnProperty(token.value)) {
            throw new Error(`Undefined variable: ${token.value}`);
          }
          
          const varValue = variables[token.value];
          if (varValue === null || varValue === undefined) {
            throw new Error(`Invalid variable value: ${token.value}`);
          }
          
          const numValue = Number(varValue);
          if (isNaN(numValue)) {
            throw new Error(`Invalid variable value: ${token.value}`);
          }
          
          stack.push(numValue);
          break;
          
        case 'unknown_function':
          throw new Error(`Unknown function: ${token.value}`);
          break;
          
        case 'operator':
          if (stack.length < 2) {
            throw new Error(`Insufficient operands for operator: ${token.value}`);
          }
          
          const b = stack.pop();
          const a = stack.pop();
          let result;
          
          switch (token.value) {
            case '+':
              result = a + b;
              break;
            case '-':
              result = a - b;
              break;
            case '*':
              result = a * b;
              break;
            case '/':
              if (b === 0) {
                throw new Error('Division by zero');
              }
              result = a / b;
              break;
            case '^':
              result = Math.pow(a, b);
              break;
            default:
              throw new Error(`Invalid operator: ${token.value}`);
          }
          
          stack.push(result);
          break;
          
        case 'function':
          const funcInfo = this.functions[token.value];
          if (!funcInfo) {
            throw new Error(`Unknown function: ${token.value}`);
          }
          
          let argCount;
          if (funcInfo.argCount === -1) {
            // 可变参数函数，使用记录的参数个数
            argCount = token.argCount || 0;
            if (argCount === 0) {
              throw new Error(`Function ${token.value} requires at least 1 argument(s)`);
            }
          } else {
            argCount = funcInfo.argCount;
            // 检查实际参数个数
            const actualArgCount = token.argCount || funcInfo.argCount;
            if (actualArgCount !== funcInfo.argCount) {
              throw new Error(`Function ${token.value} requires ${funcInfo.argCount} argument(s)`);
            }
          }
          
          if (stack.length < argCount) {
            throw new Error(`Function ${token.value} requires ${argCount} argument(s)`);
          }
          
          const args = [];
          for (let i = 0; i < argCount; i++) {
            args.unshift(stack.pop());
          }
          
          // 检查数学域错误
          this.checkMathDomain(token.value, args);
          
          const funcResult = funcInfo.func.apply(null, args);
          stack.push(funcResult);
          break;
      }
    }
    
    if (stack.length !== 1) {
      throw new Error('Invalid expression');
    }
    
    return stack[0];
  }

  /**
   * 获取函数参数个数（用于可变参数函数）
   * @param {string} funcName - 函数名
   * @param {Array} stack - 计算栈
   * @returns {number} 参数个数
   */
  getFunctionArgCount(funcName, stack) {
    // 简化处理：max和min函数默认取2个参数
    // 实际实现中需要在解析阶段记录参数个数
    if (funcName === 'max' || funcName === 'min') {
      return Math.min(2, stack.length);
    }
    return 1;
  }

  /**
   * 检查数学域错误
   * @param {string} funcName - 函数名
   * @param {Array} args - 参数数组
   */
  checkMathDomain(funcName, args) {
    switch (funcName) {
      case 'sqrt':
        if (args[0] < 0) {
          throw new Error('Math domain error: sqrt of negative number');
        }
        break;
        
      case 'log':
      case 'log10':
      case 'log2':
        if (args[0] <= 0) {
          if (args[0] === 0) {
            throw new Error('Math domain error: log of zero');
          } else {
            throw new Error('Math domain error: log of negative number');
          }
        }
        break;
        
      case 'asin':
      case 'acos':
        if (args[0] < -1 || args[0] > 1) {
          throw new Error(`Math domain error: ${funcName} argument out of range [-1, 1]`);
        }
        break;
    }
  }
}

module.exports = FormulaParser;