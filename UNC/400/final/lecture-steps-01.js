(() => {
  'use strict';

  const t = String.raw;
  const tripTimes = t`\(7,10,12,13,15,16,18,21\) minutes`;
  const binRows = [
    [t`\([5,10)\)`, t`\(1\)`],
    [t`\([10,15)\)`, t`\(3\)`],
    [t`\([15,25)\)`, t`\(4\)`]
  ];

  window.LectureSteps ??= {};
  window.LectureSteps['01'] = {
    'observation-histogram': {
      title: '一行代表谁？一根柱子又代表什么？',
      steps: [
        {
          setup: 'A campus log records the distance, route, and travel time for each of eight trips.',
          prompt: 'What is the observational unit?',
          options: ['One route category', 'One recorded trip', 'One measured variable'],
          correct: 1,
          hint: 'Think about what one row represents.',
          explain: 'One row describes one trip. Distance and time are numerical variables. Route type is a categorical variable.',
          explainZh: '一行记录一趟通勤，所以观测单位（observational unit）是一趟。路程和时间是数值变量，路线类型是分类变量。'
        },
        {
          setup: `The recorded times are ${tripTimes}. A bin includes its lower endpoint and excludes its upper endpoint.`,
          prompt: t`How many trips fall in the bin \([10,15)\)?`,
          options: [t`\(2\)`, t`\(3\)`, t`\(4\)`],
          correct: 1,
          hint: 'Count 10 and stop before 15.',
          explain: t`The bin contains \(10,12,13\) minutes. Its frequency is \(3\) trips and its relative frequency is \(\frac38\).`,
          explainZh: t`\(10,12,13\) 分钟落在这个分箱（bin）内，频数是 \(3\)，相对频数是 \(\frac38\)。`
        },
        {
          setup: 'The same eight trips are grouped into unequal-width bins. On a density histogram, each bar’s area gives the share of trips in that bin.',
          prompt: t`What is the height of the bar for \([15,25)\) minutes?`,
          options: [t`\(0.05\) per minute`, t`\(0.40\) per minute`, t`\(0.50\) per minute`],
          correct: 0,
          hint: 'First find the share of trips, then divide by the width of the bin.',
          explain: t`The area is \(\frac48=0.5\) and the width is \(10\) minutes. The height is \(\frac{0.5}{10}=0.05\) per minute. The middle bar reaches \(\frac{3}{8\cdot5}=0.075\) per minute, even though it contains fewer trips.`,
          explainZh: t`最后一箱的面积是 \(\frac48=0.5\)，宽 \(10\) 分钟，所以密度柱高是每分钟 \(0.05\)。中间箱更窄，柱高达每分钟 \(0.075\)，其中的通勤却更少。`,
          table: { head: ['Bin (minutes)', 'Trip count'], rows: binRows }
        },
        {
          setup: t`In a larger log, most trips take \(10\) to \(20\) minutes. Traffic occasionally pushes the time as high as \(55\) minutes.`,
          prompt: 'Which description fits this distribution?',
          options: ['A long right tail', 'A long left tail', 'A symmetric distribution'],
          correct: 0,
          hint: 'Long trips sit at the high end of the horizontal axis.',
          explain: 'A long right tail means the distribution is right-skewed. Long trips pull the mean upward. The median depends on position in the sorted list and is usually less sensitive to them.',
          explainZh: '高值方向的尾巴更长，叫右偏（right-skewed）。极慢的几趟会拉高均值，中位数由排序后的中间位置决定，通常受影响较小。'
        },
        {
          setup: 'A histogram shows one cluster of short trips and another cluster of long trips. You redraw it with wider bins.',
          prompt: 'What could happen to the two visible peaks?',
          options: ['Each trip would appear twice.', 'A wider bin could merge the peaks.', 'The share of trips across all bins would decrease.'],
          correct: 1,
          hint: 'A wider bin can cover observations that formerly went into separate bins.',
          explain: 'Bimodal means two visible peaks. Bin width can hide that pattern, so check more than one reasonable width before interpreting it.',
          explainZh: '两个明显峰叫双峰（bimodal）。分箱太宽可能把它们合成一根柱子。判断形状时可以换一个合理的箱宽再看。'
        }
      ],
      example: {
        title: '隔壁学校的密度图更高，能说他们记录的人更多吗？',
        question: 'The other school’s peak is taller. Can you conclude that its survey covered more trips?',
        answer: ['两个密度直方图（density histograms）的总面积都是一。更高的峰可以来自更集中的数据。', '要比较记录了多少趟，需要看样本量或频数（frequency）。']
      }
    },
    'weighted-mean': {
      title: '平均每条路线，还是平均每趟通勤？',
      steps: [
        {
          setup: 'The eight recorded times in the campus log add to 112 minutes.',
          prompt: 'What is the mean travel time per recorded trip?',
          options: [t`\(8\) minutes`, t`\(14\) minutes`, t`\(16\) minutes`],
          correct: 1,
          hint: 'You could spread the total travel time evenly across the eight trips.',
          explain: t`The arithmetic mean is \(\bar y=\frac{112}{8}=14\) minutes. The denominator counts trips.`,
          explainZh: t`把 \(112\) 分钟平分给 \(8\) 趟，算术平均数（arithmetic mean）是 \(14\) 分钟。分母告诉你在平均谁。`
        },
        {
          setup: 'A different survey reports only a mean and a count for each route category.',
          prompt: 'If the two route categories receive equal weight, what is the average of the two reported means?',
          options: [t`\(17\) minutes`, t`\(15\) minutes`, t`\(20\) minutes`],
          correct: 1,
          hint: 'Use one number from each row, without using the trip counts.',
          explain: t`The two category means have equal weight, so the result is \(\frac{10+20}{2}=15\) minutes. This answers a question about categories.`,
          explainZh: t`每类路线只贡献一个均值，等权平均是 \(\frac{10+20}{2}=15\) 分钟。`,
          table: {
            head: ['Route category', 'Trip count', 'Mean time (minutes)'],
            rows: [['Direct', t`\(30\)`, t`\(10\)`], ['Transfer', t`\(70\)`, t`\(20\)`]]
          }
        },
        {
          setup: t`In that survey, the \(70\) transfer trips average \(20\) minutes each.`,
          prompt: 'What was the total travel time across the transfer trips?',
          options: [t`\(20\) minutes`, t`\(1400\) minutes`, t`\(1700\) minutes`],
          correct: 1,
          hint: 'If each of the 70 trips took exactly its group mean, what would the total be?',
          explain: t`The transfer trips account for \(70(20)=1400\) minutes. The direct trips account for \(30(10)=300\) minutes.`,
          explainZh: t`组均值乘趟数可还原组里的时间合计。换乘组是 \(1400\) 分钟，直达组是 \(300\) 分钟。`
        },
        {
          setup: t`The direct and transfer groups sum to \(1700\) minutes over \(100\) trips.`,
          prompt: 'What is the mean across all trips?',
          options: [t`\(15\) minutes`, t`\(17\) minutes`, t`\(20\) minutes`],
          correct: 1,
          hint: 'The question gives each trip equal weight.',
          explain: t`The trip-weighted mean is \(\frac{1700}{100}=17\) minutes. Equivalently, the normalized weights of the two groups are \(0.3\) and \(0.7\).`,
          explainZh: t`按通勤趟数加权的均值（weighted mean）是 \(17\) 分钟。归一化权重是两组的趟数占比 \(0.3\) 和 \(0.7\)。`
        },
        {
          setup: 'The survey counts double for both groups, but the group means are unchanged.',
          prompt: 'What happens to the overall trip-weighted mean?',
          options: [t`It rises to \(34\) minutes.`, t`It falls to \(15\) minutes.`, t`It stays at \(17\) minutes.`],
          correct: 2,
          hint: 'Both group shares stay the same.',
          explain: 'The total time and total number of trips both double. Their ratio stays the same.',
          explainZh: '所有权重同时乘同一个正数，分子与分母也乘同一个数，结果不变。'
        }
      ],
      example: {
        title: '小班和大班都给了平均分，怎么求每个学生的平均分？',
        question: t`One class has \(10\) students and a mean score of \(100\). Another has \(30\) students and a mean score of \(80\). What is the mean across students?`,
        answer: [t`先还原全体学生的总分：\(10(100)+30(80)=3400\)。`, t`再除以学生人数：\(\frac{3400}{40}=85\)。如果问题说 average across classes，等权结果才是 \(90\)。`]
      }
    },
    'spread-variance': {
      title: '用时都围绕十四分钟，怎样量出波动？',
      steps: [
        {
          setup: t`The eight trip times are centered at \(14\) minutes. The first trip takes \(7\) minutes and the last takes \(21\) minutes.`,
          prompt: 'What are their signed deviations from the mean?',
          options: [t`\((7,7)\) minutes`, t`\((-7,7)\) minutes`, t`\((-7,-7)\) minutes`],
          correct: 1,
          hint: 'Subtract 14 from each observed time in the order given.',
          explain: t`The first trip is \(7\) minutes below the mean and the last is \(7\) minutes above it. Their signed deviations cancel.`,
          explainZh: t`偏差（deviation）是观测值减中心：\(7-14=-7\)，\(21-14=7\)。符号表示偏离的方向。`,
          visual: { kind: 'comparison', before: true, caption: 'The dashed line marks the mean.', unit: 'minutes', reference: 14, domain: [7, 21], values: [{ label: 'First trip', value: 7 }, { label: 'Last trip', value: 21 }] }
        },
        {
          setup: t`The deviations of all eight trips are \(-7,-4,-2,-1,1,2,4,7\) minutes. Their signed sum is zero.`,
          prompt: t`How much do the two extreme trips contribute to the sum of squared deviations?`,
          options: [t`\(0\) square minutes`, t`\(49\) square minutes`, t`\(98\) square minutes`],
          correct: 2,
          hint: 'Square each deviation before adding.',
          explain: t`The two extreme trips contribute \((-7)^2+7^2=98\) square minutes. Each squared distance appears twice, so all eight contribute \(2(49+16+4+1)=140\) square minutes.`,
          explainZh: t`两端的偏差先平方再相加，得 \((-7)^2+7^2=98\) 分钟平方。四种平方距离分别出现两次，所以全部八趟贡献 \(2(49+16+4+1)=140\) 分钟平方。`
        },
        {
          setup: 'You want to describe exactly these eight trips. For this question they are the entire population of interest.',
          prompt: t`What is their population variance if their squared deviations sum to \(140\) square minutes?`,
          options: [t`\(17.5\) square minutes`, t`\(20\) square minutes`, t`\(140\) square minutes`],
          correct: 0,
          hint: 'Average the squared deviations over all eight members of this population.',
          explain: t`The population variance is \(\sigma^2=\frac{140}{8}=17.5\) square minutes. Here the center \(14\) is the mean of the whole population you defined.`,
          explainZh: t`把这八趟当成完整总体时，总体方差（population variance）就是总体平方偏差的平均：\(\sigma^2=\frac{140}{8}=17.5\) 分钟平方。`
        },
        {
          setup: 'Now treat the eight trips as a random sample from a larger population. You use the same sample both to estimate its center and to estimate its spread.',
          prompt: t`What is the sample variance \(s^2\)?`,
          options: [t`\(17.5\) square minutes`, t`\(20\) square minutes`, t`\(4.47\) square minutes`],
          correct: 1,
          hint: 'For the usual sample variance, divide by one less than the sample size.',
          explain: t`The sample variance is \(s^2=\frac{140}{8-1}=20\) square minutes. Once seven deviations from the estimated mean are known, the eighth is fixed by the fact that they sum to zero.`,
          explainZh: t`样本方差（sample variance）用 \(n-1\) 作分母，结果是 \(20\) 分钟平方。前七个相对样本均值的偏差一旦确定，最后一个就要让八个偏差的和等于零。`
        },
        {
          setup: t`The sample variance is \(20\) square minutes. You want to report the spread on the original time scale.`,
          prompt: 'Which value is the sample standard deviation?',
          options: [t`\(20\) minutes`, t`About \(4.47\) square minutes`, t`About \(4.47\) minutes`],
          correct: 2,
          hint: 'Take the square root of the variance and its unit.',
          explain: t`The sample standard deviation is \(s=\sqrt{20}\approx4.47\) minutes. A square root converts square minutes back to minutes.`,
          explainZh: t`样本标准差（sample standard deviation）为 \(\sqrt{20}\approx4.47\) 分钟。平方根把方差的分钟平方还原为分钟。`
        }
      ],
      example: {
        title: '每趟都加两分钟，标准差会跟着加吗？',
        question: t`A clock correction adds \(2\) minutes to every trip. Then the times are converted from minutes to seconds. What is the new standard deviation if the old one was \(4\) minutes?`,
        answer: [t`每个值与均值都加 \(2\) 分钟，偏差相同，所以标准差仍是 \(4\) 分钟。`, t`改成秒后，每个偏差都乘 \(60\)，标准差变为 \(240\) 秒，方差的数值则乘 \(60^2\)。`]
      }
    },
    'quartiles-boxplot': {
      title: '最慢的一趟突然变长，箱子和须会怎样？',
      steps: [
        {
          setup: `The ordered trip times are ${tripTimes}.`,
          prompt: 'What is the median?',
          options: [t`\(13\) minutes`, t`\(14\) minutes`, t`\(15\) minutes`],
          correct: 1,
          hint: 'There are eight observations. Use the fourth and fifth.',
          explain: t`The two middle times are \(13\) and \(15\), so the median is \(\frac{13+15}{2}=14\) minutes. This is the line inside the box.`,
          explainZh: t`排序后中间两项是 \(13\) 和 \(15\)。中位数（median）是两者的均值 \(14\) 分钟，对应箱体内的中线。`
        },
        {
          setup: 'For these eight trips, use the median of the lower four times for the first quartile and the median of the upper four for the third quartile.',
          prompt: t`Which pair gives \((Q_1,Q_3)\)?`,
          options: [t`\((7,21)\) minutes`, t`\((10,18)\) minutes`, t`\((11,17)\) minutes`],
          correct: 2,
          hint: 'The lower half is 7, 10, 12, 13. The upper half is 15, 16, 18, 21.',
          explain: t`The first quartile is \(\frac{10+12}{2}=11\) minutes and the third is \(\frac{16+18}{2}=17\) minutes. They form the two ends of the box.`,
          explainZh: t`上下半各取中位数，得第一和第三四分位数（quartiles）\(Q_1=11\)、\(Q_3=17\) 分钟。若考试指定了不同的分位数规则，就按题目用。`
        },
        {
          setup: t`The box runs from \(Q_1=11\) to \(Q_3=17\) minutes.`,
          prompt: 'What is the interquartile range?',
          options: [t`\(6\) minutes`, t`\(9\) minutes`, t`\(14\) minutes`],
          correct: 0,
          hint: 'Measure the length of the box.',
          explain: t`The interquartile range is \(\mathrm{IQR}=Q_3-Q_1=17-11=6\) minutes. It measures the span between the two quartiles.`,
          explainZh: t`四分位距（IQR）是 \(17-11=6\) 分钟，表示箱体两端之间的跨度。`
        },
        {
          setup: t`The longest trip is corrected from \(21\) to \(30\) minutes. The quartiles are still \(11\) and \(17\) minutes.`,
          prompt: t`The upper outlier fence is \(Q_3+1.5\,\mathrm{IQR}\). Is the corrected trip an outlier?`,
          options: [t`Yes. The upper fence is \(26\) minutes.`, t`No. The upper fence is \(30\) minutes.`, t`No. The longest observation always lies inside the fence.`],
          correct: 0,
          hint: 'Multiply the IQR of 6 by 1.5 first.',
          explain: t`The upper fence is \(17+1.5(6)=26\) minutes. A trip taking \(30\) minutes lies above it and is plotted separately.`,
          explainZh: t`上界线（upper fence）是 \(17+1.5(6)=26\) 分钟。\(30\) 分钟越线，单独标为离群值（outlier）。`
        },
        {
          setup: t`After the correction, the three largest recorded times are \(16,18,30\) minutes and the upper fence is \(26\) minutes.`,
          prompt: 'At what observed time should the upper whisker end?',
          options: [t`\(18\) minutes`, t`\(26\) minutes`, t`\(30\) minutes`],
          correct: 0,
          hint: 'Find the largest actual observation that still falls within the fence.',
          explain: t`The whisker ends at \(18\) minutes. The fence is a cutoff for judging observations. The only observation beyond it is plotted by itself.`,
          explainZh: t`上须（upper whisker）止于界线内实际出现的最大值 \(18\) 分钟。\(26\) 分钟只是用于判断的界线，\(30\) 分钟则另画一个点。`
        }
      ],
      example: {
        title: '刚好在线上算离群值吗？',
        question: t`An upper fence is \(26\) minutes. The maximum observed time is exactly \(26\) minutes. Where does the upper whisker end?`,
        answer: [t`上界线以内包含恰好等于界线的观测。只有大于 \(26\) 分钟才会单独画作离群点。`, t`因此上须刚好止于实际观测 \(26\) 分钟。`]
      }
    },
    'covariance-correlation': {
      title: '路程长的通勤通常也更慢，怎样用数字表达？',
      steps: [
        {
          setup: t`A trip in the campus log has distance \(x=5\) km and time \(y=21\) minutes. The data means are \(\bar x=3\) km and \(\bar y=14\) minutes.`,
          prompt: 'What is the product of this trip’s two deviations from the means?',
          options: [t`\(-14\) km-minutes`, t`\(0\) km-minutes`, t`\(14\) km-minutes`],
          correct: 2,
          hint: 'Find the distance and time deviations for the same trip, then multiply.',
          explain: t`Both values are above their means, so \((5-3)(21-14)=14\) km-minutes. A trip below both means also gives a positive product.`,
          explainZh: t`一定用同一趟的两个偏差来相乘。两个值都高于各自均值时，\((5-3)(21-14)=14\) 千米·分钟。两个值都低于均值也贡献正值。`
        },
        {
          setup: t`For the eight paired observations, the products of deviations sum to \(40\) km-minutes.`,
          prompt: 'What is the sample covariance?',
          options: [t`\(\frac{40}{7}\) km-minutes`, t`\(\frac{40}{8}\) km-minutes`, t`\(-\frac{40}{7}\) km-minutes`],
          correct: 0,
          hint: 'Sample covariance uses the same denominator as sample variance.',
          explain: t`The sample covariance is \(s_{xy}=\frac{40}{8-1}\approx5.71\) km-minutes. Its positive sign means positive products dominate the sum.`,
          explainZh: t`样本协方差（sample covariance）用 \(n-1\) 作分母，得到约 \(5.71\) 千米·分钟。正号表示同方向的偏差乘积贡献更大。`
        },
        {
          setup: t`Keep the same pairs, but convert distances from kilometers to meters by multiplying all distances by \(1000\).`,
          prompt: 'How do the numerical covariance and the correlation change?',
          options: ['Both are multiplied by 1000.', 'The covariance is multiplied by 1000. The correlation stays the same.', 'The covariance stays the same. The correlation is divided by 1000.'],
          correct: 1,
          hint: 'Correlation divides covariance by the product of the two standard deviations.',
          explain: t`Both \(s_{xy}\) and \(s_x\) gain a factor of \(1000\), so it cancels in \(r=\frac{s_{xy}}{s_xs_y}\). Correlation is unitless.`,
          explainZh: t`协方差和路程标准差各乘 \(1000\)。相关系数（correlation coefficient）\(r=\frac{s_{xy}}{s_xs_y}\) 中，分子分母的倍率抵消，且结果无单位。`
        },
        {
          setup: 'A second dataset records departure time relative to the busiest part of the day. Commutes are longest at that busy time and shorter on either side, in a symmetric pattern.',
          prompt: 'What can happen to the correlation between departure time and commute length?',
          options: ['It must be positive.', 'It must be negative.', 'It can be zero even though the scatterplot shows a pattern.'],
          correct: 2,
          hint: 'Two points equally far to the left and right can have the same travel time.',
          explain: 'The paired products on opposite sides can cancel. Correlation measures linear association, so a curved pattern can have zero correlation.',
          explainZh: '左右对称的点有相同的纵轴偏差，却有相反的横轴偏差，乘积会抵消。相关系数衡量的是线性关联（linear association）。'
        }
      ],
      example: {
        title: '八趟都是三公里，还能求相关系数吗？',
        question: t`All eight trips have distance \(3\) km but their times vary. What are the covariance and correlation?`,
        answer: [t`路程对于其均值的偏差全为零，每个配对乘积都为零，所以协方差是零。`, t`路程的标准差 \(s_x=0\)。相关系数的公式分母是 \(s_xs_y\)，因此相关系数无定义（undefined）。`]
      }
    },
    'line-prediction': {
      title: '拟合线能预测几分钟？这个数字怎样解释？',
      steps: [
        {
          setup: t`A line fitted to the campus trip log is \(\widehat y=4+\frac{10}{3}x\), with distance \(x\) in kilometers and travel time \(y\) in minutes.`,
          prompt: t`What is the predicted time for a \(3\)-km trip?`,
          options: [t`\(10\) minutes`, t`\(14\) minutes`, t`\(17\) minutes`],
          correct: 1,
          hint: 'Put 3 in place of x and keep the intercept.',
          explain: t`The predicted value is \(\widehat y=4+\frac{10}{3}(3)=14\) minutes. The hat marks a prediction from the fitted line.`,
          explainZh: t`把 \(x=3\) 代入，得到预测值（predicted value）\(\widehat y=14\) 分钟。帽子表示这是用拟合线算出的值。`
        },
        {
          setup: t`Two recorded trips cover \(3\) km and take \(13\) and \(15\) minutes. The line predicts \(14\) minutes for both.`,
          prompt: t`For the \(15\)-minute trip, what is the observed time minus the fitted time?`,
          options: [t`\(-1\) minute`, t`\(0\) minutes`, t`\(+1\) minute`],
          correct: 2,
          hint: 'Subtract the prediction from the recorded time.',
          explain: t`The residual is \(15-14=1\) minute. This trip took one minute longer than the fitted line predicted.`,
          explainZh: t`残差（residual）等于实际减预测：\(15-14=1\) 分钟。该趟比拟合线的预测慢一分钟。`
        },
        {
          setup: t`The equation is still \(\widehat y=4+\frac{10}{3}x\).`,
          prompt: 'What does the slope tell us about predicted time for one additional kilometer?',
          options: [t`It increases by \(\frac{10}{3}\) minutes.`, t`It increases by \(4\) minutes.`, t`It stays the same.`],
          correct: 0,
          hint: 'Compare predictions at x and x plus one.',
          explain: t`One additional kilometer is associated with about \(3.33\) more minutes of predicted time. The slope’s units are minutes per kilometer.`,
          explainZh: t`句型可以写 “one additional kilometer is associated with about \(3.33\) more minutes of predicted time.” 斜率单位是分钟每千米。`
        },
        {
          setup: t`All recorded distances are between \(1\) and \(5\) km. The intercept gives a prediction of \(4\) minutes at \(x=0\).`,
          prompt: 'Why should you interpret that prediction cautiously?',
          options: ['Zero kilometers is outside the range of the observed trips.', 'The intercept can only be read at the average distance.', 'Every short trip is required to have a negative residual.'],
          correct: 0,
          hint: 'Check whether the training data include distances near the proposed input.',
          explain: 'The intercept is the fitted value at zero distance. Using the line outside the observed range is extrapolation and needs extra justification.',
          explainZh: '截距（intercept）就是输入为零时的拟合值。在观测范围之外使用拟合线，属于外推（extrapolation）。'
        },
        {
          setup: t`For this campus trip log, the fitted line gives \(R^2\approx0.952\).`,
          prompt: 'What is an appropriate interpretation?',
          options: [t`The line accounts for about \(95.2\%\) of the variation in recorded travel times.`, t`About \(95.2\%\) of individual trips are predicted exactly.`, t`Adding distance causes \(95.2\%\) of each trip's duration.`],
          correct: 0,
          hint: 'R-squared compares squared errors with those from predicting the mean for everyone.',
          explain: t`Compared with using the mean time for every trip, the line reduces the sum of squared prediction errors by about \(95.2\%\) in this sample.`,
          explainZh: t`\(R^2\) 描述样本拟合。如果用这批记录的平均用时预测每一趟，会得到一份平方误差总和。改用拟合线后，这份总和减少约 \(95.2\%\)。`
        }
      ],
      example: {
        title: '换一辆车就一定能省下模型预测的时间吗？',
        question: 'In an observational study, people who take the bus have shorter predicted travel times than people who drive. Would switching to the bus necessarily save the predicted amount of time?',
        answer: ['拟合结果描述样本中的关联（association）。公交乘客可能住得更近，出发时段也可能不同。', '要作因果结论，需要能把交通工具的影响与这些差别分开的研究设计。']
      }
    },
    'samples-parameters': {
      title: '手里只有八趟记录，想知道的却是全校情况？',
      steps: [
        {
          setup: t`You want to know what share of all campus commutes this term take at most \(14\) minutes. You have measured eight trips.`,
          prompt: 'What is the population?',
          options: ['The eight measured trips', 'All campus commutes during that term', 'Only the commutes taking at most 14 minutes'],
          correct: 1,
          hint: 'Identify the group the question is trying to describe.',
          explain: t`The population includes all campus commutes in the term. The population proportion \(p\) is the unknown share meeting the time target. The eight measured trips are the sample.`,
          explainZh: t`总体（population）是这个学期全校的通勤。\(p\) 是其中达标的真实比例，也就是总体参数（parameter）。八趟记录是样本（sample）。`
        },
        {
          setup: t`Four of the eight trips take at most \(14\) minutes. Code each of those trips as \(1\), and code each of the other trips as \(0\).`,
          prompt: 'What is the observed estimate of the population proportion?',
          options: [t`\(0.25\)`, t`\(0.50\)`, t`\(4\)`],
          correct: 1,
          hint: 'Divide the sum of the indicators by the number of trips.',
          explain: t`The rule \(\widehat p=\frac{\text{number meeting the target}}{\text{sample size}}\) is an estimator. This sample gives the observed estimate \(\widehat p=\frac48=0.50\).`,
          explainZh: t`用达标趟数除以样本趟数，是每组样本都能用的规则，叫估计量（estimator）。这组实际算出的 \(0.50\) 是估计值（estimate）。`
        },
        {
          setup: t`Another group samples eight trips in the same term and finds that five meet the target.`,
          prompt: 'Which quantity changed between the two samples?',
          options: ['The target share in the whole campus population', 'The rule for computing the sample proportion', 'The observed estimate'],
          correct: 2,
          hint: 'The two groups use the same calculation with different observations.',
          explain: t`The estimates are \(\frac48\) and \(\frac58\). Their difference illustrates sampling variability. Both groups aim to estimate the same fixed \(p\).`,
          explainZh: t`同样的规则，抽到不同记录，得到 \(\frac48\) 和 \(\frac58\)。这是抽样变异（sampling variability），两组想估的总体参数 \(p\) 相同。`
        },
        {
          setup: 'You want to separately describe differences between individual trip times and differences between estimates from repeated samples.',
          prompt: 'What measures how much the estimated share varies across samples?',
          options: ['The standard deviation of trip times within one sample', 'The standard error of the estimated share', 'The sample proportion itself'],
          correct: 1,
          hint: 'The changing quantity is an estimate. Each repeated sample contributes one estimate.',
          explain: 'The standard error describes the spread of an estimator over repeated samples. The standard deviation of individual trip times describes trip-to-trip spread.',
          explainZh: '标准误（standard error）描述反复抽样时估计量有多波动。用时的标准差衡量的是一趟和另一趟之间的差异。'
        },
        {
          setup: 'A survey still aims to describe all trips this term, but it samples only early-morning trips. Midday trips are often slower.',
          prompt: 'What can happen if the survey collects many more early-morning trips?',
          options: ['It can estimate the early-morning share more precisely and still overestimate the full-term share.', 'It must become representative of all times of day.', 'The survey must report a lower share than before.'],
          correct: 0,
          hint: 'Ask whether the added observations include any previously missed trips.',
          explain: 'More data from the same narrow group can reduce random fluctuations within that group. The sampling design still misses a slower part of the population, so systematic bias can remain.',
          explainZh: '继续收集早晨样本，可能更精确地估出早晨的比例。整天都想估时，遗漏较慢的中午通勤造成的系统偏误（bias）依然存在。'
        }
      ],
      example: {
        title: '“这次问卷里一半达标”和“全校一半达标”差在哪？',
        question: 'A report says half the sampled trips met the target. What wording can you use if you want to draw a conclusion about the whole campus?',
        answer: [t`可以写 “We estimate that \(50\%\) of campus trips met the target.” 关键词 estimate 说明这是从样本得到的数。`, '若抽样缺少某类通勤，先说明样本实际代表哪群人，再限定能回答的问题。']
      }
    }
  };
})();
