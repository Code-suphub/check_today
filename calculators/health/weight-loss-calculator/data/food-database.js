// 食物数据库
module.exports = {
  categories: [
    {
      id: "grains",
      name: "主食类",
      foods: [
        { name: "白米饭", calories: 130, unit: "100g" },
        { name: "糙米饭", calories: 123, unit: "100g" },
        { name: "白面条", calories: 137, unit: "100g" },
        { name: "全麦面条", calories: 124, unit: "100g" },
        { name: "白面包", calories: 265, unit: "100g" },
        { name: "全麦面包", calories: 247, unit: "100g" },
        { name: "白馒头", calories: 223, unit: "100g" },
        { name: "玉米", calories: 106, unit: "100g" },
        { name: "红薯", calories: 99, unit: "100g" },
        { name: "土豆", calories: 81, unit: "100g" },
        { name: "燕麦", calories: 367, unit: "100g" },
        { name: "小米", calories: 361, unit: "100g" },
        { name: "大麦", calories: 352, unit: "100g" },
        { name: "荞麦", calories: 347, unit: "100g" },
        { name: "藜麦", calories: 368, unit: "100g" },
        { name: "意大利面", calories: 131, unit: "100g" },
        { name: "通心粉", calories: 158, unit: "100g" },
        { name: "饺子", calories: 198, unit: "100g" },
        { name: "包子", calories: 235, unit: "100g" },
        { name: "汤圆", calories: 257, unit: "100g" },
        { name: "粽子", calories: 195, unit: "100g" },
        { name: "年糕", calories: 154, unit: "100g" }
      ]
    },
    {
      id: "vegetables",
      name: "蔬菜类",
      foods: [
        { name: "白菜", calories: 17, unit: "100g" },
        { name: "菠菜", calories: 24, unit: "100g" },
        { name: "西兰花", calories: 33, unit: "100g" },
        { name: "胡萝卜", calories: 39, unit: "100g" },
        { name: "黄瓜", calories: 15, unit: "100g" },
        { name: "西红柿", calories: 19, unit: "100g" },
        { name: "青椒", calories: 22, unit: "100g" },
        { name: "茄子", calories: 21, unit: "100g" },
        { name: "冬瓜", calories: 11, unit: "100g" },
        { name: "南瓜", calories: 22, unit: "100g" },
        { name: "豆角", calories: 30, unit: "100g" },
        { name: "芹菜", calories: 12, unit: "100g" },
        { name: "韭菜", calories: 26, unit: "100g" },
        { name: "生菜", calories: 13, unit: "100g" },
        { name: "莴笋", calories: 14, unit: "100g" },
        { name: "洋葱", calories: 39, unit: "100g" },
        { name: "蒜苗", calories: 26, unit: "100g" },
        { name: "白萝卜", calories: 21, unit: "100g" },
        { name: "花椰菜", calories: 24, unit: "100g" },
        { name: "娃娃菜", calories: 8, unit: "100g" }
      ]
    },
    {
      id: "fruits",
      name: "水果类",
      foods: [
        { name: "苹果", calories: 54, unit: "100g" },
        { name: "香蕉", calories: 93, unit: "100g" },
        { name: "橙子", calories: 48, unit: "100g" },
        { name: "梨", calories: 51, unit: "100g" },
        { name: "葡萄", calories: 69, unit: "100g" },
        { name: "草莓", calories: 30, unit: "100g" },
        { name: "蓝莓", calories: 57, unit: "100g" },
        { name: "猕猴桃", calories: 56, unit: "100g" },
        { name: "柚子", calories: 33, unit: "100g" },
        { name: "柠檬", calories: 22, unit: "100g" },
        { name: "西瓜", calories: 30, unit: "100g" },
        { name: "哈密瓜", calories: 34, unit: "100g" },
        { name: "芒果", calories: 62, unit: "100g" },
        { name: "菠萝", calories: 44, unit: "100g" },
        { name: "龙眼", calories: 71, unit: "100g" },
        { name: "荔枝", calories: 70, unit: "100g" },
        { name: "樱桃", calories: 63, unit: "100g" },
        { name: "桃子", calories: 48, unit: "100g" },
        { name: "杏", calories: 38, unit: "100g" },
        { name: "李子", calories: 36, unit: "100g" }
      ]
    },
    {
      id: "meat",
      name: "肉类",
      foods: [
        { name: "鸡胸肉", calories: 133, unit: "100g" },
        { name: "鸡腿肉", calories: 181, unit: "100g" },
        { name: "鸡翅", calories: 194, unit: "100g" },
        { name: "瘦猪肉", calories: 143, unit: "100g" },
        { name: "五花肉", calories: 349, unit: "100g" },
        { name: "牛肉(瘦)", calories: 125, unit: "100g" },
        { name: "牛肉(肥瘦)", calories: 196, unit: "100g" },
        { name: "羊肉(瘦)", calories: 118, unit: "100g" },
        { name: "羊肉(肥瘦)", calories: 176, unit: "100g" },
        { name: "鸭肉", calories: 183, unit: "100g" },
        { name: "鹅肉", calories: 251, unit: "100g" },
        { name: "猪肝", calories: 129, unit: "100g" },
        { name: "鸡肝", calories: 125, unit: "100g" },
        { name: "牛肝", calories: 134, unit: "100g" },
        { name: "腊肉", calories: 181, unit: "100g" }
      ]
    },
    {
      id: "seafood",
      name: "海鲜类",
      foods: [
        { name: "鲈鱼", calories: 105, unit: "100g" },
        { name: "带鱼", calories: 127, unit: "100g" },
        { name: "黄花鱼", calories: 99, unit: "100g" },
        { name: "草鱼", calories: 112, unit: "100g" },
        { name: "鲤鱼", calories: 109, unit: "100g" },
        { name: "鲫鱼", calories: 108, unit: "100g" },
        { name: "三文鱼", calories: 139, unit: "100g" },
        { name: "金枪鱼", calories: 106, unit: "100g" },
        { name: "虾", calories: 93, unit: "100g" },
        { name: "螃蟹", calories: 95, unit: "100g" },
        { name: "扇贝", calories: 60, unit: "100g" },
        { name: "牡蛎", calories: 73, unit: "100g" },
        { name: "章鱼", calories: 135, unit: "100g" },
        { name: "鱿鱼", calories: 84, unit: "100g" },
        { name: "海带", calories: 13, unit: "100g" }
      ]
    },
    {
      id: "eggs_dairy",
      name: "蛋奶类",
      foods: [
        { name: "鸡蛋", calories: 147, unit: "100g" },
        { name: "鸭蛋", calories: 180, unit: "100g" },
        { name: "鹌鹑蛋", calories: 160, unit: "100g" },
        { name: "咸鸭蛋", calories: 190, unit: "100g" },
        { name: "松花蛋", calories: 171, unit: "100g" },
        { name: "全脂牛奶", calories: 66, unit: "100ml" },
        { name: "低脂牛奶", calories: 50, unit: "100ml" },
        { name: "脱脂牛奶", calories: 35, unit: "100ml" },
        { name: "酸奶", calories: 70, unit: "100ml" },
        { name: "希腊酸奶", calories: 97, unit: "100ml" },
        { name: "奶酪", calories: 328, unit: "100g" },
        { name: "黄油", calories: 717, unit: "100g" },
        { name: "奶油", calories: 879, unit: "100g" }
      ]
    },
    {
      id: "beans_nuts",
      name: "豆类坚果",
      foods: [
        { name: "黄豆", calories: 359, unit: "100g" },
        { name: "黑豆", calories: 341, unit: "100g" },
        { name: "绿豆", calories: 329, unit: "100g" },
        { name: "红豆", calories: 324, unit: "100g" },
        { name: "豆腐", calories: 81, unit: "100g" },
        { name: "豆浆", calories: 31, unit: "100ml" },
        { name: "豆腐干", calories: 174, unit: "100g" },
        { name: "腐竹", calories: 450, unit: "100g" },
        { name: "花生", calories: 563, unit: "100g" },
        { name: "核桃", calories: 627, unit: "100g" },
        { name: "杏仁", calories: 562, unit: "100g" },
        { name: "腰果", calories: 561, unit: "100g" },
        { name: "开心果", calories: 557, unit: "100g" },
        { name: "松子", calories: 640, unit: "100g" },
        { name: "瓜子", calories: 606, unit: "100g" }
      ]
    },
    {
      id: "snacks",
      name: "零食类",
      foods: [
        { name: "薯片", calories: 547, unit: "100g" },
        { name: "饼干", calories: 433, unit: "100g" },
        { name: "蛋糕", calories: 347, unit: "100g" },
        { name: "巧克力", calories: 516, unit: "100g" },
        { name: "冰淇淋", calories: 127, unit: "100g" },
        { name: "爆米花", calories: 387, unit: "100g" },
        { name: "果脯", calories: 321, unit: "100g" },
        { name: "蜜饯", calories: 316, unit: "100g" },
        { name: "话梅", calories: 541, unit: "100g" },
        { name: "牛肉干", calories: 550, unit: "100g" }
      ]
    },
    {
      id: "beverages",
      name: "饮品类",
      foods: [
        { name: "白开水", calories: 0, unit: "100ml" },
        { name: "茶", calories: 1, unit: "100ml" },
        { name: "黑咖啡", calories: 1, unit: "100ml" },
        { name: "拿铁咖啡", calories: 42, unit: "100ml" },
        { name: "可乐", calories: 43, unit: "100ml" },
        { name: "雪碧", calories: 40, unit: "100ml" },
        { name: "橙汁", calories: 45, unit: "100ml" },
        { name: "苹果汁", calories: 46, unit: "100ml" },
        { name: "柠檬汁", calories: 25, unit: "100ml" },
        { name: "椰汁", calories: 51, unit: "100ml" },
        { name: "蜂蜜水", calories: 82, unit: "100ml" },
        { name: "功能饮料", calories: 54, unit: "100ml" }
      ]
    },
    {
      id: "seasonings",
      name: "调料类",
      foods: [
        { name: "食用油", calories: 899, unit: "100g" },
        { name: "橄榄油", calories: 884, unit: "100g" },
        { name: "香油", calories: 898, unit: "100g" },
        { name: "蚝油", calories: 51, unit: "100g" },
        { name: "生抽", calories: 63, unit: "100g" },
        { name: "老抽", calories: 65, unit: "100g" },
        { name: "醋", calories: 31, unit: "100g" },
        { name: "盐", calories: 0, unit: "100g" },
        { name: "糖", calories: 400, unit: "100g" },
        { name: "蜂蜜", calories: 321, unit: "100g" }
      ]
    }
  ]
};