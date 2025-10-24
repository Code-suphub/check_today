-- 房贷计算器配置数据
-- 插入各城市的公积金贷款配置（包含首套房和二套房）

-- 北京
INSERT INTO config (category, calculator, config_data) 
VALUES (
  'mortgage_calculation',
  'mortgage_config_beijing',
  '{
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
        "maxLoanRatio": 0.7,
        "interestRate": 0.0420,
        "description": "首套房商贷最高70%"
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
        "maxLoanRatio": 0.6,
        "interestRate": 0.0490,
        "description": "二套房商贷最高60%"
      }
    }
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- 上海
INSERT INTO config (category, calculator, config_data) 
VALUES (
  'mortgage_calculation',
  'mortgage_config_shanghai',
  '{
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
        "maxLoanRatio": 0.7,
        "interestRate": 0.0430,
        "description": "首套房商贷最高70%"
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
        "maxLoanRatio": 0.5,
        "interestRate": 0.0500,
        "description": "二套房商贷最高50%"
      }
    }
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- 广州
INSERT INTO config (category, calculator, config_data) 
VALUES (
  'mortgage_calculation',
  'mortgage_config_guangzhou',
  '{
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
        "maxLoanRatio": 0.7,
        "interestRate": 0.0410,
        "description": "首套房商贷最高70%"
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
        "maxLoanRatio": 0.6,
        "interestRate": 0.0480,
        "description": "二套房商贷最高60%"
      }
    }
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- 深圳
INSERT INTO config (category, calculator, config_data) 
VALUES (
  'mortgage_calculation',
  'mortgage_config_shenzhen',
  '{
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
        "maxLoanRatio": 0.7,
        "interestRate": 0.0430,
        "description": "首套房商贷最高70%"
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
        "maxLoanRatio": 0.5,
        "interestRate": 0.0500,
        "description": "二套房商贷最高50%"
      }
    }
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- 杭州
INSERT INTO config (category, calculator, config_data) 
VALUES (
  'mortgage_calculation',
  'mortgage_config_hangzhou',
  '{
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
        "maxLoanRatio": 0.7,
        "interestRate": 0.0420,
        "description": "首套房商贷最高70%"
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
        "maxLoanRatio": 0.6,
        "interestRate": 0.0490,
        "description": "二套房商贷最高60%"
      }
    }
  }'::jsonb
) ON CONFLICT DO NOTHING;
