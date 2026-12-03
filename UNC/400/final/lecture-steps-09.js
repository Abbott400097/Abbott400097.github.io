'use strict';

window.LectureSteps ??= {};
window.LectureSteps['09'] = {
  "invert-pivot": {
    "title": "二十五趟通勤，能把真实平均估到多近？",
    "steps": [
      {
        "setup": "A random sample of \\(25\\) commutes has an average travel time of \\(11\\) minutes.",
        "prompt": "Which value should be the center of a confidence interval for the population mean?",
        "options": [
          "\\(25\\) minutes",
          "\\(11\\) minutes",
          "\\(0\\) minutes"
        ],
        "correct": 1,
        "hint": "Use the mean calculated from this sample.",
        "explain": "The sample mean of \\(11\\) minutes is the center. Another sample could give a different center.",
        "explainZh": "从样本均值 \\(11\\) 分钟出发。再抽一批通勤，算出的中心可能移动。"
      },
      {
        "setup": "The sample standard deviation of individual commute times is \\(s=2\\) minutes.",
        "prompt": "How much do sample means typically vary across repeated samples of twenty-five independent commutes?",
        "options": [
          "\\(2\\) minutes",
          "\\(2\\times25=50\\) minutes",
          "\\(\\frac{2}{\\sqrt{25}}=0.4\\) minutes"
        ],
        "correct": 2,
        "hint": "You are estimating the variability of a mean. Recall the square-root rule from Chapter 8.",
        "explain": "Divide \\(2\\) by \\(5\\) to get a standard error of \\(0.4\\) minutes for the sample mean.",
        "explainZh": "把 \\(2\\) 除以 \\(5\\)，得到均值的标准误（standard error）\\(0.4\\) 分钟。"
      },
      {
        "setup": "The critical value for this \\(95\\%\\) confidence interval is \\(2.064\\).",
        "prompt": "How far does the interval extend on each side of the sample mean?",
        "options": [
          "\\(0.8256\\) minutes",
          "\\(2.064\\) minutes",
          "\\(1.6512\\) minutes"
        ],
        "correct": 0,
        "hint": "Multiply \\(2.064\\) by the standard error of \\(0.4\\) minutes.",
        "explain": "The margin of error is \\(2.064\\times0.4=0.8256\\) minutes. That is how far the interval extends on each side.",
        "explainZh": "\\(2.064\\times0.4=0.8256\\)，这就是一侧的误差限（margin of error）。"
      },
      {
        "setup": "The interval is centered at \\(11\\) minutes and extends \\(0.8256\\) minutes to each side.",
        "prompt": "What is the approximate confidence interval for the population mean?",
        "options": [
          "\\([11.00,11.83]\\) minutes",
          "\\([10.17,11.83]\\) minutes",
          "\\([10.60,11.40]\\) minutes"
        ],
        "correct": 1,
        "hint": "Subtract the full margin of error for the lower endpoint and add it for the upper endpoint.",
        "explain": "The lower endpoint is \\(11-0.8256\\) and the upper endpoint is \\(11+0.8256\\). Round the endpoints after calculating them.",
        "visual": {
          "kind": "intervals",
          "unit": "minutes",
          "reference": 11,
          "caption": "The dashed line marks the sample mean.",
          "values": [
            {
              "label": "Confidence interval",
              "lo": 10.17,
              "hi": 11.83
            }
          ]
        },
        "explainZh": "用 \\(11-0.8256\\) 得下端，用 \\(11+0.8256\\) 得上端。最后再四舍五入。"
      }
    ]
  },
  "read-coverage": {
    "title": "重复调查时，哪几条区间盖住真实平均？",
    "steps": [
      {
        "setup": "The simulation reveals that the fixed population mean is \\(11\\) minutes.",
        "prompt": "Which interval contains eleven minutes?",
        "options": [
          "Only interval B",
          "Both intervals",
          "Only interval A"
        ],
        "correct": 2,
        "hint": "Look for the interval that crosses the dashed line.",
        "explain": "Interval A runs from \\(10\\) to \\(12\\) minutes and contains \\(11\\). Interval B starts at \\(11.2\\), above the true mean.",
        "visual": {
          "kind": "intervals",
          "unit": "minutes",
          "reference": 11,
          "before": true,
          "values": [
            {
              "label": "Interval A",
              "lo": 10,
              "hi": 12
            },
            {
              "label": "Interval B",
              "lo": 11.2,
              "hi": 12.4
            }
          ],
          "caption": "The dashed line marks the true mean."
        },
        "explainZh": "甲从 \\(10\\) 到 \\(12\\)，包含 \\(11\\)。乙从 \\(11.2\\) 开始，起点已经高过真值。"
      },
      {
        "setup": "Take another sample of commutes from the same population using the same method.",
        "prompt": "What can change from one sample to the next?",
        "options": [
          "The sample mean and its confidence interval",
          "The true population mean",
          "The confidence level chosen in advance"
        ],
        "correct": 0,
        "hint": "The observations can be different each time.",
        "explain": "Each sample produces its own mean and interval. All the intervals estimate the same fixed population mean.",
        "explainZh": "每批记录会产生自己的平均和区间。这里所有批次都在估计同一个固定真值。"
      },
      {
        "setup": "Under the same conditions, repeatedly sample commutes and construct a \\(95\\%\\) confidence interval each time.",
        "prompt": "What does the 95 percent confidence level describe?",
        "options": [
          "Each interval contains 95 percent of individual commute times.",
          "About 95 percent of the intervals contain the true mean in the long run.",
          "It is the chance that the next sample mean falls in the current interval."
        ],
        "correct": 1,
        "hint": "Each sample produces one interval. Check whether that interval contains the same fixed mean.",
        "explain": "The confidence level is the long-run proportion of intervals that contain the fixed population mean.",
        "explainZh": "数的是覆盖固定真值的区间。某一条已经画好的区间或某一趟通勤，都不是这个比例的计数对象。"
      },
      {
        "setup": "In \\(10\\) repetitions, \\(8\\) intervals contain the true mean.",
        "prompt": "Does that show that the 95 percent confidence interval procedure is faulty?",
        "options": [
          "Yes. Exactly nine and a half out of every ten intervals must contain the mean.",
          "Yes. The true mean should also change from sample to sample.",
          "No. The number of intervals that contain the mean can vary in a small set of repetitions."
        ],
        "correct": 2,
        "hint": "The procedure describes long-run coverage. Ten repetitions are a small set.",
        "explain": "With many repetitions, the observed coverage proportion becomes more stable. In just ten repetitions, it can fall above or below the nominal level.",
        "explainZh": "同样的规则做很多次，命中比例才会趋于稳定。只看十次，结果可能比标称覆盖率高，也可能比它低。"
      }
    ]
  },
  "estimated-scale": {
    "title": "标准差是题目给的，还是用这批数据估的？",
    "steps": [
      {
        "setup": "The problem gives the sample standard deviation \\(s=2\\) minutes for these \\(25\\) commutes.",
        "prompt": "What does the value of two minutes describe?",
        "options": [
          "The known population standard deviation for all campus commutes",
          "The variation in individual commute times in this sample",
          "The standard deviation of the sample mean"
        ],
        "correct": 1,
        "hint": "The value of \\(s\\) comes from the \\(25\\) observed trips.",
        "explain": "Another sample gives a new value of \\(s\\). The population standard deviation \\(\\sigma\\) is still unknown.",
        "explainZh": "换一批记录要重新算 \\(s\\)。总体的个体标准差 \\(\\sigma\\) 仍然未知。"
      },
      {
        "setup": "Both samples come from normal populations. Use \\(Z\\) when the population standard deviation is known and \\(t\\) when it is estimated.",
        "prompt": "Which reference table should you use in each case?",
        "options": [
          "\\(Z\\) on the left and \\(t\\) on the right",
          "\\(t\\) on the left and \\(Z\\) on the right",
          "\\(Z\\) in both cases"
        ],
        "correct": 0,
        "hint": "When you estimate the standard deviation from a sample, the estimate can vary between samples.",
        "explain": "Use \\(Z\\) when the population standard deviation is known. When you estimate it with \\(s\\), use \\(t\\) to account for that additional variation.",
        "table": {
          "head": [
            "Case A (left)",
            "Case B (right)"
          ],
          "rows": [
            [
              "Known population standard deviation \\(\\sigma=2\\)",
              "Only the sample standard deviation \\(s=2\\) is known"
            ]
          ]
        },
        "explainZh": "总体标准差已知时用 \\(Z\\)。总体标准差未知、用 \\(s\\) 来估时，\\(t\\) 给这个额外的波动留出余地。"
      },
      {
        "setup": "You calculated a sample mean and standard deviation from \\(25\\) commute times.",
        "prompt": "How many degrees of freedom do you use for the t critical value?",
        "options": [
          "\\(25\\)",
          "\\(2\\)",
          "\\(24\\)"
        ],
        "correct": 2,
        "hint": "For this one-sample mean problem, subtract one from the sample size.",
        "explain": "There are \\(25-1=24\\) degrees of freedom. The deviations from the sample mean sum to zero, so the first \\(24\\) determine the last one.",
        "explainZh": "自由度（degrees of freedom）为 \\(25-1=24\\)。以样本均值为中心后，偏差和为零，最后一项由前面各项决定。"
      },
      {
        "setup": "The central area is \\(95\\%\\), and the two tails are symmetric.",
        "prompt": "What is the area in the right tail?",
        "options": [
          "\\(0.05\\)",
          "\\(0.025\\)",
          "\\(0.95\\)"
        ],
        "correct": 1,
        "hint": "Five percent remains. Divide it evenly between the two tails.",
        "explain": "The right-tail area is \\(0.025\\), so the cumulative probability to the left is \\(0.975\\). Enter \\(24\\) degrees of freedom and cumulative probability \\(0.975\\) in the lookup tool to get approximately \\(2.064\\).",
        "explainZh": "右边留 \\(0.025\\)，所以临界值左边累计为 \\(0.975\\)。在站内查表工具输入自由度 \\(24\\) 和累计概率 \\(0.975\\)，得到约 \\(2.064\\)。"
      },
      {
        "setup": "Both problems use a scale of \\(0.4\\) minutes for the variability of the mean and keep the central \\(95\\%\\) of the reference distribution.",
        "prompt": "Which setup gives the larger margin of error?",
        "options": [
          "The \\(t\\) margin, \\(2.064\\times0.4\\)",
          "The \\(Z\\) margin, \\(1.960\\times0.4\\)",
          "Both margins are the same."
        ],
        "correct": 0,
        "hint": "The scale is the same. Compare the multipliers.",
        "explain": "The \\(t\\) critical value is larger. The heavier tails of the t distribution push the cutoffs farther out for the same central probability.",
        "explainZh": "本例 \\(t\\) 给的倍数更大。它的两侧尾部更厚，要把界线向外放一些，才有相同的中央面积。"
      }
    ]
  },
  "three-templates": {
    "title": "三种区间，先认出题目要你估哪个数",
    "steps": [
      {
        "setup": "The university wants to estimate the mean time for a campus commute.",
        "prompt": "Which sample statistic should be the center of the interval?",
        "options": [
          "The longest commute in the sample",
          "The sample proportion of commutes over fifteen minutes",
          "The sample mean commute time"
        ],
        "correct": 2,
        "hint": "The question asks how many minutes a commute takes on average.",
        "explain": "The target is the population mean, so use the sample mean \\(\\bar x\\) as the center. If the population standard deviation is unknown, use \\(\\frac{s}{\\sqrt n}\\) and a \\(t\\) critical value.",
        "explainZh": "估的是总体均值（population mean），中心用样本均值 \\(\\bar x\\)。未知总体标准差时，配上 \\(\\frac{s}{\\sqrt n}\\) 和 \\(t\\) 表。"
      },
      {
        "setup": "A random inspection of \\(50\\) packages of dried noodles finds \\(10\\) with damaged seals.",
        "prompt": "Which value should be the center of the confidence interval for the proportion of damaged packages in the batch?",
        "options": [
          "\\(\\frac{10}{50}=20\\%\\)",
          "\\(10\\) packages",
          "\\(50\\%\\)"
        ],
        "correct": 0,
        "hint": "Divide the number of damaged packages by the number inspected.",
        "explain": "The target is the population proportion. The center is the sample proportion of damaged packages, which is 20 percent.",
        "explainZh": "这次估的是总体比例（population proportion）。中心是样本中百分之二十破损。"
      },
      {
        "setup": "The sample proportion of damaged packages is \\(0.20\\). The true proportion for the batch is unknown.",
        "prompt": "Using this course’s confidence interval method for a proportion, which value goes into the standard error formula?",
        "options": [
          "A default proportion of \\(0.50\\)",
          "The sample proportion, \\(0.20\\)",
          "The unknown population proportion"
        ],
        "correct": 1,
        "hint": "The sample supplies the proportion you can put into the formula.",
        "explain": "Substitute \\(\\hat p=0.20\\) into \\(\\sqrt{\\frac{\\hat p(1-\\hat p)}{n}}\\). Then use a \\(t\\) critical value with \\(n-1\\) degrees of freedom for this course’s approximate interval.",
        "explainZh": "用 \\(\\hat p=0.20\\) 代入 \\(\\sqrt{\\frac{\\hat p(1-\\hat p)}{n}}\\)，再配 \\(n-1\\) 个自由度的 \\(t\\) 临界值。这是本课的近似区间。"
      },
      {
        "setup": "Now you want to estimate how much the predicted commute time changes for each additional kilometer.",
        "prompt": "Which estimate should be the center of the interval?",
        "options": [
          "The mean commute time for everyone",
          "The proportion of people whose trips exceed a time limit",
          "The estimated slope on distance in the regression output"
        ],
        "correct": 2,
        "hint": "“For each additional kilometer” asks how the predicted outcome changes.",
        "explain": "Center the interval at the estimated slope, in minutes per kilometer. Take the standard error from the same row of the regression output.",
        "explainZh": "中心是回归表上的斜率估计，单位是分钟每公里。到斜率所在的同一行拿它的标准误。"
      },
      {
        "setup": "A regression uses \\(25\\) observations and estimates one intercept and two slopes.",
        "prompt": "How many degrees of freedom do you use for a t confidence interval for one slope?",
        "options": [
          "\\(22\\)",
          "\\(24\\)",
          "\\(23\\)"
        ],
        "correct": 0,
        "hint": "Subtract the two slope coefficients and the intercept from the sample size.",
        "explain": "The regression has \\(25-2-1=22\\) residual degrees of freedom. Here \\(k=2\\) counts only the slopes.",
        "explainZh": "回归有 \\(25-2-1=22\\) 个残差自由度。这里 \\(k=2\\) 只数斜率。"
      }
    ]
  },
  "design-precision": {
    "title": "想要更窄的区间，改哪个数有用？",
    "steps": [
      {
        "setup": "One study records \\(25\\) commutes and another records \\(100\\). Both have a sample standard deviation of \\(2\\) minutes.",
        "prompt": "How large is the second study’s standard error for the mean relative to the first study’s?",
        "options": [
          "One quarter as large",
          "Twice as large",
          "Half as large"
        ],
        "correct": 2,
        "hint": "Multiplying the sample size by four doubles its square root.",
        "explain": "The standard error drops from \\(\\frac2{\\sqrt{25}}=0.4\\) minutes to \\(\\frac2{\\sqrt{100}}=0.2\\) minutes. If the sample standard deviations differ, calculate each standard error separately.",
        "explainZh": "标准误从 \\(\\frac2{\\sqrt{25}}=0.4\\) 降到 \\(\\frac2{\\sqrt{100}}=0.2\\) 分钟。两批记录的标准差若不同，要分别重算。"
      },
      {
        "setup": "Using the same data, you raise the confidence level from \\(90\\%\\) to \\(99\\%\\).",
        "prompt": "How does the interval change to achieve higher long-run coverage?",
        "options": [
          "Both endpoints move outward, making the interval wider.",
          "Both endpoints move inward, making the interval narrower.",
          "Only the center moves to the right."
        ],
        "correct": 0,
        "hint": "The sample mean stays the same. Think about how far the interval needs to extend on either side.",
        "explain": "Higher confidence requires a larger critical value. Keeping the same sample and standard error makes both endpoints move outward.",
        "explainZh": "提高置信水平，要用更大的临界值。样本和标准误一样时，两端都会向外移动。"
      },
      {
        "setup": "Your sample size calculation gives a lower bound of about \\(61.47\\) to keep the margin of error at most half a minute.",
        "prompt": "What is the minimum number of commutes to record?",
        "options": [
          "Sixty-one commutes",
          "Sixty-two commutes",
          "Sixty commutes"
        ],
        "correct": 1,
        "hint": "Find the smallest whole number that meets the lower bound.",
        "explain": "Round up to \\(62\\) commutes. A sample of \\(61\\) falls short, so its margin of error could exceed the target.",
        "explainZh": "向上取整为 \\(62\\) 趟。\\(61\\) 少于要求，可能使误差限超过目标。"
      },
      {
        "setup": "The original \\(25\\) commutes averaged \\(11\\) minutes. You then record another commute that took \\(20\\) minutes.",
        "prompt": "Can you use the old sample mean and standard error in the new calculation?",
        "options": [
          "Yes. Just add one to the degrees of freedom.",
          "Yes. Just increase the confidence level.",
          "Recalculate both from the updated data."
        ],
        "correct": 2,
        "hint": "This trip changes the total travel time and can change the spread.",
        "explain": "The updated mean is \\(\\frac{25\\cdot11+20}{26}\\approx11.35\\) minutes. The sample standard deviation can also change, so recalculate the interval.",
        "explainZh": "新的平均为 \\(\\frac{25\\cdot11+20}{26}\\approx11.35\\) 分钟。样本标准差也可能变化，所以区间要重算。"
      }
    ]
  },
  "read-benchmarks": {
    "title": "把区间画出来，再看旧均值站在哪里",
    "steps": [
      {
        "setup": "The old benchmark is \\(10\\) minutes. The new \\(95\\%\\) confidence interval is \\([10.17,11.83]\\) minutes.",
        "prompt": "Where does the old benchmark lie relative to the interval?",
        "options": [
          "To the left of the interval",
          "Inside the interval",
          "To the right of the interval"
        ],
        "correct": 0,
        "hint": "Compare the ten-minute benchmark with the lower endpoint.",
        "explain": "The lower endpoint of \\(10.17\\) is already above \\(10\\). The entire interval is above the benchmark, so the data support a longer mean commute time.",
        "visual": {
          "kind": "intervals",
          "unit": "minutes",
          "reference": 10,
          "values": [
            {
              "label": "95% interval",
              "lo": 10.17,
              "hi": 11.83
            }
          ],
          "caption": "The dashed line marks the old benchmark."
        },
        "explainZh": "下端 \\(10.17\\) 已经超过 \\(10\\)。区间内的数都大于旧基准，数据支持当前平均用时更长。"
      },
      {
        "setup": "Another study gives an interval of \\([9.8,11.4]\\) minutes. The old benchmark is still \\(10\\).",
        "prompt": "What can you conclude when the interval contains the old benchmark?",
        "options": [
          "The true mean has been proven to be exactly ten minutes.",
          "The data are consistent with a mean of ten minutes.",
          "Every individual commute is close to ten minutes."
        ],
        "correct": 1,
        "hint": "Check the position of ten minutes relative to the endpoints.",
        "explain": "The interval contains \\(10\\) along with other values. The data are consistent with the old benchmark.",
        "visual": {
          "kind": "intervals",
          "unit": "minutes",
          "reference": 10,
          "values": [
            {
              "label": "Interval from the other study",
              "lo": 9.8,
              "hi": 11.4
            }
          ],
          "caption": "The dashed line marks the old benchmark."
        },
        "explainZh": "这条区间包含 \\(10\\)，也包含其他值。因此数据仍与旧基准相容。"
      },
      {
        "setup": "The same commute data give a \\(99\\%\\) interval of approximately \\([9.88,12.12]\\) minutes.",
        "prompt": "Why does the wider interval contain ten minutes?",
        "options": [
          "The sample mean changed because you collected new data.",
          "Ten minutes is now the sample mean.",
          "The endpoints move farther out at the higher confidence level."
        ],
        "correct": 2,
        "hint": "The data stayed the same. Only the confidence level changed.",
        "explain": "The center stays at \\(11\\) minutes. The wider \\(99\\%\\) interval contains the \\(10\\)-minute benchmark that the \\(95\\%\\) interval excluded.",
        "explainZh": "中心仍是 \\(11\\) 分钟。\\(99\\%\\) 区间更宽，所以包含 \\(95\\%\\) 区间排除的 \\(10\\) 分钟。"
      },
      {
        "setup": "The university changes its schedule only when the mean commute exceeds the old benchmark of \\(10\\) minutes by at least \\(3\\) minutes.",
        "prompt": "Does the \\(95\\%\\) interval \\([10.17,11.83]\\) support reaching the threshold for a schedule change?",
        "options": [
          "Yes, because the entire interval is above the old benchmark.",
          "The whole interval is below the required thirteen minutes.",
          "Yes, because the upper endpoint exceeds eleven minutes."
        ],
        "correct": 1,
        "hint": "Convert “three minutes longer than the old benchmark” to a threshold on the same scale.",
        "explain": "The threshold is \\(10+3=13\\) minutes. The interval excludes the old benchmark of \\(10\\) minutes, and its upper endpoint is below \\(13\\).",
        "explainZh": "判断是否达到调班门槛，要看 \\(10+3=13\\) 分钟。区间排除了旧的 \\(10\\) 分钟，同时它的上端还没到 \\(13\\)。"
      }
    ]
  }
};
