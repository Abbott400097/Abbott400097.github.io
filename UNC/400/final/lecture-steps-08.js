(() => {
  'use strict';

  const t = String.raw;
  window.LectureSteps ??= {};
  window.LectureSteps['08'] = {
    'what-random': {
      title: '如果再抽一次，哪些数会变？',
      steps: [
        {
          setup: t`We study commutes at the same school during a fixed period. Let \(\mu\) be the population mean commute time.`,
          prompt: "If you sample a new group the same way, which quantity stays fixed?",
          options: ["The population mean commute time", "The mean commute time in the new sample", "The longest commute in the new sample"],
          correct: 0,
          hint: "Separate the whole school from the people in one sample.",
          explain: t`\(\mu\) is a population parameter. A new sample gives a new estimate of the same population mean.`,
          explainZh: t`\(\mu\) 指全校的真实平均用时，是总体参数（population parameter）。换一批人，仍在估这个数。`
        },
        {
          setup: t`You sample \(5\) people at the school. Their average commute time is \(19\) minutes.`,
          prompt: "What does 19 minutes represent?",
          options: ["The known population mean", "The sample mean", "The time of any one commute"],
          correct: 1,
          hint: "Did the number come from the whole school or from these 5 people?",
          explain: t`The observed mean of \(19\) minutes is an estimate. The rule of taking the mean of a sample is an estimator.`,
          explainZh: t`\(19\) 是这组记录算出的估计值（estimate）。每次抽到一组就求平均，这条计算规则叫估计量（estimator）。`
        },
        {
          setup: t`You and a classmate each sample \(5\) people. Your mean is \(19\) minutes, and your classmate's is \(23\) minutes.`,
          prompt: "If more people repeat the survey, what should each sample contribute to a graph of sample means?",
          options: ["Every commute time in that sample", "The true population mean", "One mean calculated from that sample"],
          correct: 2,
          hint: "What number do you calculate again when you draw a new sample?",
          explain: t`Each sample contributes one mean, starting with \(19\) and \(23\). The distribution of these means is the sampling distribution.`,
          explainZh: t`每组只贡献一个样本均值，前两组贡献 \(19\) 和 \(23\)。很多组均值的分布叫抽样分布（sampling distribution）。`
        },
        {
          setup: "If you repeat the survey many times, some sample means are high and some are low.",
          prompt: "When is the sample mean an unbiased estimator?",
          options: ["Its long-run average equals the population mean.", "Every sample mean equals the population mean.", "Everyone in each sample has the same commute time."],
          correct: 0,
          hint: "Unbiased describes the long-run center.",
          explain: "An unbiased estimator is centered on the true parameter over repeated samples. One sample might still happen to include people with shorter commutes.",
          explainZh: '估计量无偏（unbiased）说的是重复抽样的平均结果对准真实值。一组样本仍可能抽到一批走得较快的人。'
        }
      ]
    },
    'average-cancels': {
      title: '一个快、一个慢，平均会落在哪里？',
      steps: [
        {
          setup: t`Use \(20\) minutes as a reference. The first person's commute takes \(14\) minutes, and the second person's takes \(26\) minutes.`,
          prompt: "Where does their average commute time fall?",
          options: [t`Below \(20\) minutes`, t`Exactly \(20\) minutes`, t`Above \(20\) minutes`],
          correct: 1,
          hint: "How far is each time from 20 minutes?",
          explain: t`Their average is \(\frac{14+26}{2}=20\) minutes. One time is \(6\) minutes below the reference and the other is \(6\) above, so the differences cancel.`,
          explainZh: t`\(\frac{14+26}{2}=20\) 分钟。第一人比基准少 \(6\) 分钟，第二人多 \(6\) 分钟，两个差抵消了。`,
          visual: { kind: 'comparison', unit: 'minutes', caption: 'The dashed line marks 20 minutes.', reference: 20, domain: [14, 26], values: [{ label: 'First person', value: 14 }, { label: 'Second person', value: 26 }] }
        },
        {
          setup: t`Now take a different pair. Both commutes take \(26\) minutes, and the reference is still \(20\) minutes.`,
          prompt: "What is the average for this pair?",
          options: [t`\(20\) minutes`, t`\(26\) minutes`, t`\(23\) minutes`],
          correct: 1,
          hint: "Both commutes are longer than the reference time.",
          explain: t`The average is \(\frac{26+26}{2}=26\) minutes. Both times are \(6\) minutes above the reference, so the average is also \(6\) minutes above it.`,
          explainZh: t`\(\frac{26+26}{2}=26\) 分钟。两个人都多花 \(6\) 分钟，取平均后还是多 \(6\) 分钟。`,
          visual: { kind: 'comparison', unit: 'minutes', caption: 'The dashed line marks 20 minutes.', reference: 20, domain: [14, 26], values: [{ label: 'First person', value: 26 }, { label: 'Second person', value: 26 }] }
        },
        {
          setup: t`In a simple model, each trip independently takes \(14\) or \(26\) minutes, with equal probability.`,
          prompt: t`What is the probability that both the first and second trips take \(26\) minutes?`,
          options: [t`\(\frac12\)`, t`\(\frac13\)`, t`\(\frac14\)`],
          correct: 2,
          hint: "Multiply the probabilities because the two trips are independent.",
          explain: t`The probability is \(\frac12\cdot\frac12=\frac14\). Each of the other three ordered pairs also has probability \(\frac14\).`,
          explainZh: t`两次都慢的概率是 \(\frac12\cdot\frac12=\frac14\)。另三种按先后区分的组合也各占 \(\frac14\)。`
        },
        {
          setup: "The table lists all four equally likely outcomes.",
          prompt: t`What is the probability that the two-trip mean is exactly \(20\) minutes?`,
          options: [t`\(\frac14\)`, t`\(\frac12\)`, t`\(\frac34\)`],
          correct: 1,
          hint: "Count the rows where the last column equals 20.",
          explain: t`Both orders with one fast trip and one slow trip give a mean of \(20\), so the probability is \(\frac24=\frac12\). A single trip can only take \(14\) or \(26\) minutes.`,
          explainZh: t`一快一慢有两种顺序，都能抵消，所以是 \(\frac24=\frac12\)。只抽一趟则只可能得到 \(14\) 或 \(26\) 分钟。`,
          table: {
            head: ['First trip (minutes)', 'Second trip (minutes)', 'Mean (minutes)'],
            rows: [
              [t`\(14\)`, t`\(14\)`, t`\(14\)`],
              [t`\(14\)`, t`\(26\)`, t`\(20\)`],
              [t`\(26\)`, t`\(14\)`, t`\(20\)`],
              [t`\(26\)`, t`\(26\)`, t`\(26\)`]
            ]
          }
        },
        {
          setup: t`The four possible means are \(14,20,20,26\) minutes. Subtracting the reference of \(20\) gives deviations of \(-6,0,0,6\) minutes.`,
          prompt: "What is the average of the four signed deviations?",
          options: [t`\(0\) minutes`, t`\(3\) minutes`, t`\(6\) minutes`],
          correct: 0,
          hint: "One mean is 6 minutes below the reference and one is 6 minutes above.",
          explain: t`The average deviation is \(0\) because \(-6\) and \(6\) cancel. The means still vary, so square each deviation to count departures in both directions.`,
          explainZh: t`平均差值是 \(0\)，因为 \(-6\) 和 \(6\) 抵消了。两边明明都有波动。要让偏离量都算进去，先把每个差值平方。`
        },
        {
          setup: "All four outcomes are equally likely. Now take the average of their squared deviations.",
          prompt: "The four squared deviations are 36, 0, 0, and 36. What is their average?",
          options: [t`\(36\) minutes squared`, t`\(18\) minutes squared`, t`\(6\) minutes squared`],
          correct: 1,
          hint: "Add the four values and divide by four.",
          explain: t`The four outcomes are equally likely, so the variance of the two-trip mean is \(\frac{36+0+0+36}{4}=18\) minutes squared. For a single trip, the squared deviation is always \(36\) minutes squared.`,
          explainZh: t`四种结果等可能，所以 \(\frac{36+0+0+36}{4}=18\) 分钟平方。这就是两趟均值的方差（variance）。只看单趟，平方距离总是 \(36\) 分钟平方。`
        },
        {
          setup: t`The variance of the two-trip mean is \(18\) minutes squared. We want to express the spread in minutes.`,
          prompt: "What is the standard deviation of the two-trip mean?",
          options: [t`\(6\) minutes`, t`\(3\) minutes`, t`About \(4.24\) minutes`],
          correct: 2,
          hint: "Take the square root of the variance.",
          explain: t`The standard deviation of the two-trip mean is \(\sqrt{18}\approx4.24\) minutes. A single trip has a standard deviation of \(\sqrt{36}=6\) minutes, so the means are more concentrated around \(20\) minutes.`,
          explainZh: t`两趟均值的标准差（standard deviation）是 \(\sqrt{18}\approx4.24\) 分钟。单趟的标准差是 \(\sqrt{36}=6\) 分钟。平均后的数字通常更靠近 \(20\) 分钟。`
        },
        {
          setup: t`The standard deviation we found for a two-trip mean, \(\sqrt{18}\), also equals \(\frac6{\sqrt2}\). Now use four trips per sample. The single-trip standard deviation is still \(6\) minutes.`,
          prompt: "What is the standard deviation of the four-trip mean?",
          options: [t`\(3\) minutes`, t`\(6\) minutes`, t`\(1.5\) minutes`],
          correct: 0,
          hint: "Divide the single-trip standard deviation by the square root of the number of trips.",
          explain: t`\(\operatorname{sd}(\bar X)=\frac{\sigma}{\sqrt n}=\frac6{\sqrt4}=3\) minutes. Here \(\sigma\) is the single-trip standard deviation and \(n\) is the number of trips per sample. Use this formula for independent trips.`,
          explainZh: t`\(\operatorname{sd}(\bar X)=\frac{\sigma}{\sqrt n}=\frac6{\sqrt4}=3\) 分钟。\(\sigma\) 是单趟标准差，\(n\) 是每组的趟数。若每趟总是一起快或慢，就不能直接套这个独立样本公式。`
        }
      ]
    },
    'proportion-discrete': {
      title: '一组里数成功，怎样变成一个比例？',
      steps: [
        {
          setup: "Check three orders. Record 1 for a return and 0 otherwise. You observe one return followed by two non-returns.",
          prompt: "What proportion of orders in this sample were returned?",
          options: [t`\(\frac13\)`, t`\(\frac23\)`, t`\(1\)`],
          correct: 0,
          hint: "Count the 1s, then divide by the number of orders.",
          explain: t`The sample proportion is \(\hat p=\frac{1+0+0}{3}=\frac13\). A proportion is the mean of the values coded as 0 or 1.`,
          explainZh: t`\(\frac{1+0+0}{3}=\frac13\)。把 0 和 1 取平均，算出的就是样本比例（sample proportion）\(\hat p\)。`
        },
        {
          setup: t`Each order is independently returned with probability \(20\%\). Each sample contains three orders.`,
          prompt: t`Can the return proportion in a single sample equal \(20\%\) exactly?`,
          options: ["Yes, if one order is returned.", "No, because the count of returns must be a whole number.", "Yes, if you draw enough different samples."],
          correct: 1,
          hint: "List the possible numbers of returns in one sample.",
          explain: t`The return count can only be \(0,1,2,3\), so the proportion can only be \(0,\frac13,\frac23,1\). Drawing more samples does not change the possible values within a single sample.`,
          explainZh: t`退货数只有 \(0,1,2,3\) 四种，所以比例只可能是 \(0,\frac13,\frac23,1\)。多抽几组也不会增加每组自己的取值。`
        },
        {
          setup: t`Each sample has three orders, and each order is independently returned with probability \(0.2\).`,
          prompt: "What is the probability of exactly one return?",
          options: [t`\(0.2\)`, t`\(0.128\)`, t`\(0.384\)`],
          correct: 2,
          hint: "The return can be the first, second, or third order.",
          explain: t`Each of those three outcomes has probability \(0.2(0.8)^2=0.128\), for a total of \(3(0.128)=0.384\). A binomial distribution counts successes in a fixed number of independent trials with the same success probability.`,
          explainZh: t`每条路是 \(0.2(0.8)^2=0.128\)，共有三条，概率为 \(3(0.128)=0.384\)。固定张数、数成功次数，用二项分布（binomial distribution）。`
        },
        {
          setup: t`A sample of three cannot give a return proportion of exactly \(20\%\), even though the population return rate is \(20\%\).`,
          prompt: "If you average the proportions from many such samples, what value will that average approach?",
          options: [t`\(20\%\)`, t`\(33.3\%\)`, t`\(50\%\)`],
          correct: 0,
          hint: "The average of many sample proportions can lie between the possible values for one sample.",
          explain: t`Each order is coded as \(0\) or \(1\), with an expected value of \(0.2\). The expected sample proportion is also \(0.2\), so the sample proportion is unbiased.`,
          explainZh: t`一张订单只记 \(0\) 或 \(1\)，长期平均是 \(0.2\)，组比例的长期平均也等于 \(0.2\)。这就是比例估计量的无偏性（unbiasedness）。`
        },
        {
          setup: t`Keep \(p=0.2\) and now draw \(100\) independent orders per sample.`,
          prompt: "What is the standard deviation of the sample return proportion?",
          options: [t`\(0.4\)`, t`\(0.04\)`, t`\(0.2\)`],
          correct: 1,
          hint: "A proportion is the mean of the 0s and 1s. Start with the variance for one order.",
          explain: t`One order has variance \(p(1-p)=0.16\). Divide by \(100\) and take the square root to get \(\operatorname{sd}(\hat p)=\sqrt{\frac{0.16}{100}}=0.04\), or \(4\) percentage points.`,
          explainZh: t`单张的方差是 \(p(1-p)=0.16\)，组平均的方差再除以 \(100\)。因此 \(\operatorname{sd}(\hat p)=\sqrt{\frac{0.16}{100}}=0.04\)，也就是 \(4\) 个百分点。`
        }
      ]
    },
    'central-limit': {
      title: '单趟用时有长尾，很多趟的平均也会这样吗？',
      steps: [
        {
          setup: "Some commutes take much longer because of traffic, so individual times have a long right tail. You repeatedly take samples of the same size, with independent trips in each sample.",
          prompt: "When each sample is large, which values may have an approximately bell-shaped distribution?",
          options: ["Individual commute times", "The means of the samples", "The longest commute in each sample"],
          correct: 1,
          hint: "Think about which statistic can balance fast and slow trips.",
          explain: "The central limit theorem describes the distribution of sample means. With independent draws from the same population and finite variance, that distribution approaches a normal shape as each sample gets larger.",
          explainZh: '中心极限定理（central limit theorem）说的是很多组的均值。对同一总体独立取样、波动有限且每组够大时，组均值的分布逐渐接近正态。'
        },
        {
          setup: t`In another example, one trip has population mean \(\mu=20\) minutes and population standard deviation \(\sigma=6\) minutes. Each sample contains \(36\) independent trips.`,
          prompt: "What are the mean and standard deviation of the sampling distribution of the sample mean?",
          options: [t`\(20\) and \(6\) minutes`, t`\(36\) and \(1\) minute`, t`\(20\) and \(1\) minute`],
          correct: 2,
          hint: "Keep the population mean and divide the single-trip standard deviation by the square root of the sample size.",
          explain: t`The distribution of sample means is centered at \(20\) minutes. Its standard deviation is \(\frac{6}{\sqrt{36}}=1\) minute.`,
          explainZh: t`组均值仍以 \(20\) 分钟为中心，组均值的标准差是 \(\frac{6}{\sqrt{36}}=1\) 分钟。`
        },
        {
          setup: t`The distribution of sample means is centered at \(20\) minutes with a standard deviation of \(1\) minute. One sample has a mean of \(22\) minutes.`,
          prompt: "How many standard deviations above the center is this sample mean?",
          options: [t`\(2\)`, t`\(\frac13\)`, t`\(22\)`],
          correct: 0,
          hint: "Subtract the center, then use 1 minute as your unit of distance.",
          explain: t`The standardized value is \(z=\frac{22-20}{1}=2\). Use the standard deviation of the sample mean.`,
          explainZh: t`\(z=\frac{22-20}{1}=2\)。标准化（standardization）用的是组均值的波动尺度。`
        },
        {
          setup: t`Use a normal approximation for the sample mean. The table gives \(\Phi(2)=0.9772\), the area to the left of \(z=2\).`,
          prompt: "What is the approximate probability that the sample mean exceeds 22 minutes?",
          options: [t`\(0.9772\)`, t`\(0.0228\)`, t`\(0.9544\)`],
          correct: 1,
          hint: "Exceeds means the area to the right of the cutoff.",
          explain: t`A sample mean above \(22\) corresponds to \(Z>2\), so the upper-tail probability is \(1-0.9772=0.0228\).`,
          explainZh: t`超过 \(22\) 对应 \(Z>2\)，所以右尾概率是 \(1-0.9772=0.0228\)。`
        },
        {
          setup: "Now suppose individual observations are normally distributed and each sample contains four independent observations.",
          prompt: "What is the distribution of the sample mean?",
          options: ["Exactly normal", "Normal only as a large-sample approximation", "It depends on which four values were sampled."],
          correct: 0,
          hint: "The average of independent normal variables is also normal.",
          explain: "With a normal population, the sample mean is exactly normal. For a non-normal population, the quality of the approximation depends on the population shape and sample size. Strong skew usually calls for a larger sample.",
          explainZh: '总体正态时，独立样本的均值也精确地服从正态分布。总体非正态时，近似好不好要看总体形状和每组大小，明显偏斜时通常要用更大的样本。'
        }
      ]
    },
    'slope-uncertainty': {
      title: '换一批通勤记录，回归斜率会不会变？',
      steps: [
        {
          setup: "In each sample, record the commute distance and time, then fit a line. The slope gives the predicted change in minutes for each extra kilometer.",
          prompt: "What does one point in the sampling distribution of the slope represent?",
          options: ["The time of one commute", "One slope fitted from one sample", "The distance one person travels"],
          correct: 1,
          hint: "Each fitted line uses a whole sample.",
          explain: "Fit a new line for every sample. Each point is one estimated slope, and the distribution shows how those slopes vary.",
          explainZh: '换一组记录就重新拟合一次，图上每点是一个估计斜率（estimated slope）。这里研究的是这些斜率会怎样波动。'
        },
        {
          setup: "Suppose the true slope in the population is 3 minutes per kilometer. Two samples give slope estimates of 2.8 and 3.2.",
          prompt: "Do these two estimates show that the true slope changed?",
          options: ["Yes, the true slope must have risen.", "Yes, the true slope must have fallen.", "No, the samples contain different observations."],
          correct: 2,
          hint: "Different samples might include different traffic conditions.",
          explain: "Sampling variability can move an estimated slope up or down. The population slope in this exercise is still 3 minutes per kilometer.",
          explainZh: '每组的随机波动可以把拟合斜率往上或往下拉。真斜率（population slope）仍是这个练习设定的每公里 3 分钟。'
        },
        {
          setup: "Two studies have the same sample size and the same amount of noise in commute times. In Study A, distances cluster near 5 kilometers. In Study B, distances are spread from 1 to 9 kilometers.",
          prompt: "Which study can estimate the slope more precisely?",
          options: ["Study B, with a wider spread of distances", "Study A, with distances closer together", "Both equally, since the sample sizes are equal"],
          correct: 0,
          hint: "It is easier to judge a slope over a longer horizontal span.",
          explain: "More spread in the distances helps distinguish the slope from the same amount of noise. Under the usual constant-variance model, this gives a smaller standard error, all else equal.",
          explainZh: '路程更有跨度时，斜率更容易与同样的用时噪声区分开。在常规同方差模型下，其余条件相同，斜率的标准误更小。'
        },
        {
          setup: "Hold distances and sample size fixed. In data set A, commute times lie close to the fitted line. In data set B, they are often far from the line.",
          prompt: "Which data set gives a less precise slope estimate by the course formula?",
          options: ["Data set A", "Data set B", "They have the same precision."],
          correct: 1,
          hint: "The distances are the same, so compare the vertical spread around the line.",
          explain: "The residuals are more spread out in data set B. With the same distances, more residual variation gives a larger estimated standard error for the slope.",
          explainZh: '乙组的残差（residual）更分散。其他条件固定时，纵轴剩余噪声大，斜率的标准误也更大。'
        },
        {
          setup: t`For a simple regression, the estimated residual standard deviation is \(4\) minutes. The sum of squared deviations in distance is \(16\) square kilometers.`,
          prompt: "What is the standard error of the slope?",
          options: ["4 minutes per kilometer", "0.25 minutes per kilometer", "1 minute per kilometer"],
          correct: 2,
          hint: "Take the square root of the sum of squared distance deviations before dividing.",
          explain: t`The slope standard error is \(\frac4{\sqrt{16}}=1\) minute per kilometer. Like the slope, it measures minutes per kilometer.`,
          explainZh: t`斜率标准误是 \(\frac4{\sqrt{16}}=1\) 分钟每公里。单位跟斜率一样，都是时间除以路程。`
        }
      ]
    },
    'sd-versus-se': {
      title: '这批通勤的 2 分钟，和均值的 0.4 分钟差在哪？',
      steps: [
        {
          setup: t`You record \(25\) independent commutes. The sample mean is \(11\) minutes and the sample standard deviation is \(s=2\) minutes. The true mean is unknown.`,
          prompt: "What does the 2-minute standard deviation describe?",
          options: ["How spread out the individual trip times are in this sample", "How spread out the means of different samples are", "How far the true mean is from 11 minutes"],
          correct: 0,
          hint: "This number comes from the 25 individual times in the same sample.",
          explain: t`\(s\) is the sample standard deviation. It measures the spread of individual commute times in this sample.`,
          explainZh: t`\(s\) 是样本标准差（sample standard deviation），先描述这一组中单趟用时的离散程度。`
        },
        {
          setup: t`Keep \(n=25\) and \(s=2\) minutes. Now estimate how much the mean would vary across new samples.`,
          prompt: "What is the standard error of the sample mean?",
          options: [t`\(2\) minutes`, t`\(0.4\) minutes`, t`\(0.08\) minutes`],
          correct: 1,
          hint: "Divide the sample standard deviation by the square root of the sample size.",
          explain: t`The standard error estimates the spread of sample means. Here \(\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}=\frac2{\sqrt{25}}=0.4\) minutes.`,
          explainZh: t`标准误（standard error）估计组均值的波动。这里 \(\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}=\frac2{\sqrt{25}}=0.4\) 分钟。`
        },
        {
          setup: t`In a separate problem, the known population standard deviation for a single trip is \(\sigma=2\) minutes. Each sample again contains \(n=25\) trips.`,
          prompt: t`What does the \(0.4\) minutes calculated using \(\sigma\) represent?`,
          options: ["The true standard deviation of the sample mean", "An estimate based on one sample’s standard deviation", "The true standard deviation of a single trip"],
          correct: 0,
          hint: t`Check whether the numerator is the known population value \(\sigma\) or the observed sample value \(s\).`,
          explain: t`\(\frac{\sigma}{\sqrt n}\) is the true standard deviation of the sample mean. Using \(s\) in place of an unknown \(\sigma\) gives an estimate of that spread.`,
          explainZh: t`\(\frac{\sigma}{\sqrt n}\) 是组均值的真实抽样标准差。用 \(s\) 代替未知 \(\sigma\) 时，得到的是对这个尺度的估计。`
        },
        {
          setup: t`Return to the survey where the population standard deviation is unknown. A new sample contains \(100\) trips and again gives \(s=2\) minutes.`,
          prompt: "What is the new standard error of the sample mean?",
          options: [t`\(0.4\) minutes`, t`\(0.02\) minutes`, t`\(0.2\) minutes`],
          correct: 2,
          hint: "The sample size is four times as large, so its square root doubles.",
          explain: t`The new standard error is \(\frac{2}{\sqrt{100}}=0.2\) minutes. The mean is estimated more precisely even though the individual-trip sample standard deviation is still \(2\) minutes.`,
          explainZh: t`新的标准误是 \(\frac{2}{\sqrt{100}}=0.2\) 分钟。组均值的估计更稳，这道题中单趟样本标准差仍为 \(2\) 分钟。`
        },
        {
          setup: t`Now study the on-time rate. In a sample of \(100\) trips, \(40\) are on time. The population proportion is unknown.`,
          prompt: "Which quantity goes into the estimated standard error for the sample proportion?",
          options: [t`The sample proportion, \(\hat p=0.40\)`, t`The sample size, \(100\), in place of the proportion`, t`The mean commute time, \(11\), in place of the proportion`],
          correct: 0,
          hint: "Each trip is now coded as on time or not on time.",
          explain: t`Using the sample proportion gives \(\sqrt{\frac{0.40(1-0.40)}{100}}\approx0.049\). A hypothesis test for a proportion can instead use the proportion specified by the null hypothesis.`,
          explainZh: t`把样本比例放进标准误公式，得到 \(\sqrt{\frac{0.40(1-0.40)}{100}}\approx0.049\)。往后做比例检验时，检验给出的基准比例另有作用。`
        }
      ]
    }
  };
})();
