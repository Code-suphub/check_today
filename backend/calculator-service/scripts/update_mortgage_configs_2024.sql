-- 更新2024年10月最新房贷利率配置
-- 基于最新LPR: 5年期以上 3.60%

-- 更新北京配置
UPDATE config 
SET config_data = '{
  "cityName": "北京",
  "cityCode": "beijing",
  "firstHouse": {
    "providentFund": {
      "maxLoanAmount": 1200000,
      "maxLoanRatio": 0.8,
      "interestRate": 0.0310,
      "description": "首套房最高120万，最高贷款比例80%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0330,
      "description": "首套房商贷LPR-30BP，即3.30%"
    }
  },
  "secondHouse": {
    "providentFund": {
      "maxLoanAmount": 800000,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房最高80万，最高贷款比例60%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房商贷五环外LPR-25BP，五环内LPR-5BP"
    }
  }
}'::jsonb
WHERE calculator = 'mortgage_config_beijing' AND category = 'mortgage_calculation';

-- 更新上海配置
UPDATE config 
SET config_data = '{
  "cityName": "上海",
  "cityCode": "shanghai",
  "firstHouse": {
    "providentFund": {
      "maxLoanAmount": 1000000,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0310,
      "description": "首套房最高100万，最高贷款比例70%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0330,
      "description": "首套房商贷LPR-30BP，即3.30%"
    }
  },
  "secondHouse": {
    "providentFund": {
      "maxLoanAmount": 600000,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房最高60万，最高贷款比例60%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.5,
      "interestRate": 0.0355,
      "description": "二套房商贷LPR-25BP"
    }
  }
}'::jsonb
WHERE calculator = 'mortgage_config_shanghai' AND category = 'mortgage_calculation';

-- 更新广州配置
UPDATE config 
SET config_data = '{
  "cityName": "广州",
  "cityCode": "guangzhou",
  "firstHouse": {
    "providentFund": {
      "maxLoanAmount": 900000,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0310,
      "description": "首套房最高90万，最高贷款比例70%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0330,
      "description": "首套房商贷LPR-30BP"
    }
  },
  "secondHouse": {
    "providentFund": {
      "maxLoanAmount": 500000,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房最高50万，最高贷款比例60%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0335,
      "description": "二套房商贷LPR-25BP"
    }
  }
}'::jsonb
WHERE calculator = 'mortgage_config_guangzhou' AND category = 'mortgage_calculation';

-- 更新深圳配置
UPDATE config 
SET config_data = '{
  "cityName": "深圳",
  "cityCode": "shenzhen",
  "firstHouse": {
    "providentFund": {
      "maxLoanAmount": 900000,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0310,
      "description": "首套房最高90万，最高贷款比例70%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0330,
      "description": "首套房商贷LPR-30BP"
    }
  },
  "secondHouse": {
    "providentFund": {
      "maxLoanAmount": 500000,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房最高50万，最高贷款比例60%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.5,
      "interestRate": 0.0355,
      "description": "二套房商贷LPR-25BP"
    }
  }
}'::jsonb
WHERE calculator = 'mortgage_config_shenzhen' AND category = 'mortgage_calculation';

-- 更新杭州配置
UPDATE config 
SET config_data = '{
  "cityName": "杭州",
  "cityCode": "hangzhou",
  "firstHouse": {
    "providentFund": {
      "maxLoanAmount": 1000000,
      "maxLoanRatio": 0.8,
      "interestRate": 0.0310,
      "description": "首套房最高100万，最高贷款比例80%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.7,
      "interestRate": 0.0330,
      "description": "首套房商贷LPR-30BP"
    }
  },
  "secondHouse": {
    "providentFund": {
      "maxLoanAmount": 600000,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0355,
      "description": "二套房最高60万，最高贷款比例60%"
    },
    "commercial": {
      "maxLoanAmount": 0,
      "maxLoanRatio": 0.6,
      "interestRate": 0.0335,
      "description": "二套房商贷LPR-25BP"
    }
  }
}'::jsonb
WHERE calculator = 'mortgage_config_hangzhou' AND category = 'mortgage_calculation';
