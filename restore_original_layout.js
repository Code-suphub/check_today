// 恢复原来布局格式的脚本
const fs = require('fs');

// 读取原文件
let content = fs.readFileSync('pages/calculator/calculator.wxml', 'utf8');

// 1. 恢复地区费率显示为原来的格式，但保留个人/企业分离
const originalRateDisplay = `        <!-- 地区费率显示 -->
        <view wx:if="{{enhancedTaxData.socialInsuranceSettings.useRegionalRates}}" class="regional-rates">
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">养老保险（%）</text>
              <view class="rate-split-display">
                <view class="rate-personal">
                  <text class="rate-type">个人</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.pension || '8.0'}}%</text>
                </view>
                <view class="rate-company">
                  <text class="rate-type">企业</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.pensionCompany || '16.0'}}%</text>
                </view>
              </view>
            </view>
            <view class="rate-item">
              <text class="rate-label">医疗保险（%）</text>
              <view class="rate-split-display">
                <view class="rate-personal">
                  <text class="rate-type">个人</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.medical || '2.0'}}%</text>
                </view>
                <view class="rate-company">
                  <text class="rate-type">企业</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.medicalCompany || '10.0'}}%</text>
                </view>
              </view>
            </view>
          </view>
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">失业保险（%）</text>
              <view class="rate-split-display">
                <view class="rate-personal">
                  <text class="rate-type">个人</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.unemployment || '0.2'}}%</text>
                </view>
                <view class="rate-company">
                  <text class="rate-type">企业</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.unemploymentCompany || '0.8'}}%</text>
                </view>
              </view>
            </view>
            <view class="rate-item">
              <text class="rate-label">住房公积金（%）</text>
              <view class="rate-split-display">
                <view class="rate-personal">
                  <text class="rate-type">个人</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.housingFund || '12.0'}}%</text>
                </view>
                <view class="rate-company">
                  <text class="rate-type">企业</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.housingFundCompany || '12.0'}}%</text>
                </view>
              </view>
            </view>
          </view>
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">补充公积金（%）</text>
              <view class="rate-split-display">
                <view class="rate-personal">
                  <text class="rate-type">个人</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFund || '0.0'}}%</text>
                </view>
                <view class="rate-company">
                  <text class="rate-type">企业</text>
                  <text class="rate-value">{{enhancedTaxData.socialInsuranceSettings.displayRates.supplementaryHousingFundCompany || '0.0'}}%</text>
                </view>
              </view>
            </view>
          </view>
          
          <!-- 最低缴纳基数显示 -->
          <view wx:if="{{enhancedTaxData.minBaseAmount}}" class="min-base-info">
            <text class="min-base-label">最低缴纳基数：</text>
            <text class="min-base-value">{{enhancedTaxData.minBaseAmount}}</text>
          </view>
        </view>`;

// 2. 恢复自定义费率输入为原来的格式，但保留个人/企业分离
const originalCustomRates = `        <!-- 自定义费率输入 -->
        <view wx:if="{{!enhancedTaxData.socialInsuranceSettings.useRegionalRates}}" class="custom-rates">
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">养老保险（%）</text>
              <view class="rate-input-split">
                <input class="rate-input-personal" type="number" placeholder="个人8" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.pension}}" 
                       data-type="pension" bindinput="setCustomRate" />
                <input class="rate-input-company" type="number" placeholder="企业16" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.pensionCompany}}" 
                       data-type="pensionCompany" bindinput="setCustomRate" />
              </view>
            </view>
            <view class="rate-item">
              <text class="rate-label">医疗保险（%）</text>
              <view class="rate-input-split">
                <input class="rate-input-personal" type="number" placeholder="个人2" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.medical}}" 
                       data-type="medical" bindinput="setCustomRate" />
                <input class="rate-input-company" type="number" placeholder="企业10" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.medicalCompany}}" 
                       data-type="medicalCompany" bindinput="setCustomRate" />
              </view>
            </view>
          </view>
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">失业保险（%）</text>
              <view class="rate-input-split">
                <input class="rate-input-personal" type="number" placeholder="个人0.2" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.unemployment}}" 
                       data-type="unemployment" bindinput="setCustomRate" />
                <input class="rate-input-company" type="number" placeholder="企业0.8" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.unemploymentCompany}}" 
                       data-type="unemploymentCompany" bindinput="setCustomRate" />
              </view>
            </view>
            <view class="rate-item">
              <text class="rate-label">住房公积金（%）</text>
              <view class="rate-input-split">
                <input class="rate-input-personal" type="number" placeholder="个人12" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.housingFund}}" 
                       data-type="housingFund" bindinput="setCustomRate" />
                <input class="rate-input-company" type="number" placeholder="企业12" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.housingFundCompany}}" 
                       data-type="housingFundCompany" bindinput="setCustomRate" />
              </view>
            </view>
          </view>
          <view class="rate-group">
            <view class="rate-item">
              <text class="rate-label">补充公积金（%）</text>
              <view class="rate-input-split">
                <input class="rate-input-personal" type="number" placeholder="个人0" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.supplementaryHousingFund}}" 
                       data-type="supplementaryHousingFund" bindinput="setCustomRate" />
                <input class="rate-input-company" type="number" placeholder="企业0" 
                       value="{{enhancedTaxData.socialInsuranceSettings.customRates.supplementaryHousingFundCompany}}" 
                       data-type="supplementaryHousingFundCompany" bindinput="setCustomRate" />
              </view>
            </view>
          </view>
        </view>`;

// 替换地区费率显示部分（第一个出现的）
const rateDisplayPattern = /<!-- 地区费率显示 -->[\s\S]*?<!-- 最低缴纳基数显示 -->[\s\S]*?<\/view>\s*<\/view>/;
content = content.replace(rateDisplayPattern, originalRateDisplay);

// 替换自定义费率输入部分（所有出现的）
const customRatePattern = /<!-- 自定义费率输入 -->[\s\S]*?<\/view>\s*(?=\s*<\/view>)/g;
content = content.replace(customRatePattern, originalCustomRates);

// 写回文件
fs.writeFileSync('pages/calculator/calculator.wxml', content);

console.log('布局恢复完成！已恢复到原来的格式，但保留了个人/企业分离功能。');