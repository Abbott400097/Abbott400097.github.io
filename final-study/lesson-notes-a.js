(() => {
  'use strict';

  const t = String.raw;
  const symbol = (tex, zh, en, unit) => ({ tex, zh, en, unit });
  const ranges = (pages) => pages.map(page => Array.isArray(page) ? page : [page, page]);
  const section = (pages, annotatedPages, terms, symbols, prompt, answer, meaning, sourceNote) => ({
    pages: ranges(pages),
    annotatedPages: ranges(annotatedPages),
    terms,
    symbols,
    exam: { prompt, answer, meaning },
    ...(sourceNote ? { sourceNote } : {})
  });

  window.LessonNotesA = {
    '01': {
      pages: 31,
      gaps: [],
      sections: {
        'observation-histogram': section(
          [[2, 4], [15, 19]], [[2, 5], [15, 19]],
          [['观测单位', 'observational unit'], ['直方图', 'histogram'], ['分箱', 'bin'], ['密度', 'density'], ['双峰', 'bimodal'], ['右偏', 'right-skewed']],
          [
            symbol(t`x_i`, '第 i 张订单的等待时间', 'wait time for order i', '分钟（min）'),
            symbol(t`n_j,\ n`, '第 j 箱条数、总观测数', 'bin count, total observation count', '订单数'),
            symbol(t`\Delta_j`, '第 j 箱宽度', 'width of bin j', '分钟（min）'),
            symbol(t`h_j`, '直方图密度高度，乘箱宽得到相对频数', 'density height; height times width gives relative frequency', '每分钟（min⁻¹）')
          ],
          'Two groups have density histograms with total area one. Group A has a taller peak. Does it follow that group A has more observations?',
          'No. Each histogram is normalized. A taller peak can reflect greater concentration instead of a larger sample count.',
          '先识别纵轴是频数还是密度。密度图比较概率面积，组样本量不能由峰高推出。',
          '逐箱密度归一化以及订单图是站内推导和例子。对应页展示直方图、形状和面积归一化的密度曲线。'
        ),
        'weighted-mean': section(
          [[5, 7], 10], [[6, 8]],
          [['样本均值', 'sample mean'], ['加权平均', 'weighted average'], ['等权', 'equally weighted'], ['人口加权', 'population-weighted']],
          [
            symbol(t`x_i`, '站点 i 的单均等待时间', 'average wait per order at site i', '分钟（min）'),
            symbol(t`n,\ w_i`, '站点数、站点 i 的订单数', 'number of sites, order count at site i', '站点数、订单数'),
            symbol(t`\bar x,\ \bar x_w`, '每站等权均值、按订单加权均值', 'mean giving each site equal weight, order-weighted mean', '分钟（min）'),
            symbol(t`\alpha_i`, '第 i 个站点在全部订单中的权重份额', 'site i share of all orders', '无量纲，和为一')
          ],
          t`Two sites average \(4\) and \(10\) minutes per order and handle \(90\) and \(10\) orders. Calculate the mean wait across orders.`,
          t`The weighted mean is \(\frac{90(4)+10(10)}{100}=4.6\) minutes per order.`,
          'Across orders 规定分母是总订单数。用站点平均乘订单数，恢复各站总等待时间。',
          '原版第 10 页检验加权均值如何解读。批注版相同概念见第 7–8 页，例题改为订单场景。'
        ),
        'spread-variance': section(
          [[8, 9], [11, 12], 16], [[9, 12], 16],
          [['样本方差', 'sample variance'], ['样本标准差', 'sample standard deviation'], ['偏差', 'deviation'], ['自由度', 'degrees of freedom'], ['计量单位', 'units of measurement']],
          [
            symbol(t`x_i-\bar x`, '第 i 个观测相对样本均值的偏差', 'deviation of observation i from the sample mean', '分钟（min）'),
            symbol(t`n-1`, '计算样本方差时使用的分母', 'sample-variance degrees of freedom', '自由度计数'),
            symbol(t`s^2,\ s`, '样本方差、样本标准差', 'sample variance, sample standard deviation', '分钟平方（min²）、分钟（min）'),
            symbol(t`\mu,\ \sigma^2`, '总体均值、总体方差', 'population mean, population variance', '分钟（min）、分钟平方（min²）')
          ],
          t`All recorded waits are increased by the same \(5\) minutes. How do the sample mean and sample standard deviation change?`,
          t`The mean rises by \(5\) minutes. The standard deviation is unchanged because all deviations from the mean stay the same.`,
          '如果题干改成单位缩放，标准差乘绝对倍率，方差乘倍率的平方。',
          '样本方差除以 n−1 的无偏性推导和平移图解是站内补充，课件给出公式、解释单位并用县寿命计算。'
        ),
        'quartiles-boxplot': section(
          [[13, 14]], [[13, 14]],
          [['百分位数', 'percentile'], ['中位数', 'median'], ['四分位距', 'interquartile range (IQR)'], ['箱线图', 'box plot'], ['须线', 'whisker'], ['离群值', 'outlier']],
          [
            symbol(t`Q_1,\ Q_2,\ Q_3`, '第 25、50、75 百分位数', 'first quartile, median, third quartile', '与原数据同单位，图中为分钟'),
            symbol(t`\operatorname{IQR}`, '第三四分位数减第一四分位数', 'difference between the third and first quartiles', '分钟（min）'),
            symbol(t`L,\ U`, '按 1.5 倍 IQR 规则得到的离群值下界和上界', 'lower and upper outlier fences', '分钟（min）')
          ],
          t`A box plot has \(Q_1=10\), \(Q_3=18\), and a recorded maximum of \(32\). Is the maximum an outlier under the \(1.5\,\mathrm{IQR}\) rule?`,
          t`Yes. The IQR is \(8\) and the upper fence is \(18+1.5(8)=30\), so \(32\) lies above it.`,
          '计算出界线以后比较实际观测。须线的末端是界线内最外侧的实际点。'
        ),
        'covariance-correlation': section(
          [[20, 24]], [[20, 24]],
          [['散点图', 'scatterplot'], ['样本协方差', 'sample covariance'], ['样本相关系数', 'sample correlation coefficient'], ['测量尺度', 'measurement scale'], ['线性关联', 'linear association']],
          [
            symbol(t`(x_i,y_i)`, '同一设备的负荷与温度观测', 'paired load and temperature measurements for device i', '设备负荷单位、温度单位'),
            symbol(t`(\bar x,\bar y)`, '两列观测的中心，用来把散点分为四个象限', 'sample means of the two coordinates', '分别沿用负荷单位和温度单位'),
            symbol(t`s_{xy}`, '样本协方差，概括共同偏离均值的方向', 'sample covariance, signed joint deviation from the means', '负荷单位 × 温度单位'),
            symbol(t`s_x,\ s_y,\ r`, '两列的样本标准差，及无单位的样本相关系数', 'sample standard deviations and sample correlation', '各列单位；r 无量纲')
          ],
          'If income is changed from dollars to thousands of dollars and temperature is unchanged, how do the sample covariance and correlation change?',
          t`The sample covariance is divided by \(1000\). The correlation stays the same because the corresponding standard deviation is also divided by \(1000\).`,
          '把单位换算先写成把观测乘正的常数。协方差保留尺度，相关中的同一尺度相消。',
          '零相关的抛物线图是站内反例，课件第 20–24 页建立散点、线性相关与单位的关系。'
        ),
        'line-prediction': section(
          [[25, 27]], [[25, 27]],
          [['解释变量', 'explanatory variable'], ['响应变量', 'response variable'], ['预测值', 'predicted value'], ['截距', 'intercept'], ['斜率', 'slope'], ['拟合优度', 'goodness of fit']],
          [
            symbol(t`x_i`, '第 i 班的工单数，即输入或解释变量', 'number of jobs in shift i, the explanatory variable', '工单数'),
            symbol(t`y_i,\ \widehat y_i`, '实际总工时、根据拟合线预测的总工时', 'actual total labor time, fitted total labor time', '小时（h）'),
            symbol(t`b_0,\ b_1`, '拟合截距、每多一张工单对应的预测变化', 'fitted intercept, slope per additional job', '小时（h）、小时每工单'),
            symbol(t`R^2`, '拟合解释的样本响应变异比例', 'fraction of sample response variation explained by the fit', '无量纲')
          ],
          t`A fitted line is \(\widehat y=2+0.8x\), where \(x\) is the order count and \(y\) is labor time in hours. Interpret the slope.`,
          t`One additional order is associated with an increase of \(0.8\) hours in predicted labor time.`,
          'Interpret the slope 要写输入多一个原单位，对预测的输出有多少变化，带上输出单位。',
          '外推滑块和工单数据是站内例子。课件的原始例子以千美元为收入单位、以年为寿命单位。'
        ),
        'samples-parameters': section(
          [[28, 31]], [[28, 31]],
          [['总体', 'population'], ['样本', 'sample'], ['参数', 'parameter'], ['估计量', 'estimator'], ['估计值', 'estimate'], ['抽样变异', 'sampling variability'], ['标准误', 'standard error'], ['偏误', 'bias']],
          [
            symbol(t`p`, '总体所有订单的真实达标比例，固定未知', 'true proportion meeting the target in the population', '比例，无量纲'),
            symbol(t`\widehat p`, '样本达标比例，用作总体比例的估计量', 'sample proportion used to estimate the population proportion', '比例，无量纲'),
            symbol(t`\operatorname{SE}(\widehat p)`, '估计量在重复抽样中的波动尺度', 'estimated sampling standard deviation of the sample proportion', '比例，与估计量同单位')
          ],
          t`A random sample has \(68\) on-time orders out of \(80\). Identify the parameter, estimator, and estimate.`,
          t`The parameter is the population on-time share \(p\). The estimator is the sample share \(\widehat p\). The observed estimate is \(\frac{68}{80}=0.85\).`,
          '先写想知道的总体属性，再写对任一样本适用的计算规则，最后报本次抽到的数。'
        )
      }
    },
    '02': {
      pages: 33,
      gaps: [],
      sections: {
        'sample-space-events': section(
          [[3, 9], [11, 12]], [[3, 12]],
          [['随机试验', 'random experiment'], ['基本结果', 'elementary outcome'], ['样本空间', 'sample space'], ['交集', 'intersection'], ['并集', 'union'], ['补集', 'complement'], ['穷尽划分', 'exhaustive partition']],
          [
            symbol(t`S,\ \omega`, '全部基本结果的集合、其中的某个结果', 'sample space, individual outcome', '集合或有序结果，无物理单位'),
            symbol(t`A,\ B`, '第一枚骰子至多为 2、两枚骰子总和至少为 5', 'first roll at most two, sum of both rolls at least five', '事件集合'),
            symbol(t`A\cap B,\ A\cup B,\ A^c`, '同时满足、至少满足一个、未满足 A 的结果集合', 'intersection, inclusive union, complement', '事件集合')
          ],
          'Describe the event that exactly one of A and B occurs. Do events with at least one head and at least one tail partition three coin flips?',
          t`Exactly one means \((A\cap B^c)\cup(A^c\cap B)\). The coin events do not form a partition because outcomes with both a head and a tail belong to both events.`,
          'Exactly one 要排除同时发生。划分要求每个结果属于且仅属于一个集合。'
        ),
        'probability-weights': section(
          [4, 10, [13, 14]], [4, [13, 14]],
          [['等可能结果', 'equally likely outcomes'], ['长期相对频率', 'long-run relative frequency'], ['概率公理', 'probability axioms'], ['补集规则', 'complement rule']],
          [
            symbol(t`P(\{\omega\})`, '某个基本结果的概率质量', 'probability of one elementary outcome', '无量纲'),
            symbol(t`P(A),\ P(A^c)`, '目标事件概率及其余结果概率', 'event probability and its complement probability', '无量纲'),
            symbol(t`p,\ m`, '图中单次正面概率、等可能情形的基本结果数', 'single-flip head probability and number of equally likely outcomes', '概率、结果数')
          ],
          t`Two independent tosses have head probability \(0.7\) on each toss. What is the probability of observing at least one head?`,
          t`The complement is two tails, with probability \((1-0.7)^2=0.09\). The requested probability is \(1-0.09=0.91\).`,
          '各结果的概率不同就不能直接数格子。至少一次的补集是一次也没有。',
          '原版第 10 页定义概率；同一长期频率观念也对应批注版第 4、13–14 页的等可能例子与公理。偏硬币是站内拓展。'
        ),
        'addition-overlap': section(
          [[16, 20]], [[16, 20]],
          [['加法规则', 'addition rule'], ['至少一个', 'at least one'], ['恰好一个', 'exactly one'], ['均未发生', 'neither occurs'], ['重叠', 'overlap']],
          [
            symbol(t`A,\ B`, '两类订单故障。在公式中也可表示任意两个事件', 'two order problems, or any two events in the formula', '事件集合'),
            symbol(t`P(A\cap B)`, '两种故障同时发生的概率', 'probability that both problems occur', '无量纲'),
            symbol(t`P(A\cup B)`, '至少发生一种故障的概率', 'probability that at least one problem occurs', '无量纲')
          ],
          t`Let \(P(A)=0.50\), \(P(B)=0.40\), and \(P(A\cap B)=0.20\). Find the probabilities that exactly one occurs and that neither occurs.`,
          t`The union has probability \(0.70\). Exactly one has probability \(0.70-0.20=0.50\), and neither has probability \(1-0.70=0.30\).`,
          '先算并集。恰好一个再扣掉交集；都不发生则取并集的补集。',
          '交集上下界是由课件的四格非负性直接推导出的站内补充。'
        ),
        'conditional-denominator': section(
          [[21, 24]], [[21, 24]],
          [['条件概率', 'conditional probability'], ['已知', 'given that'], ['联合概率', 'joint probability'], ['乘法规则', 'multiplication rule']],
          [
            symbol(t`A,\ B`, 'A 是所问事件，B 是已知事件', 'target event and conditioning event', '事件集合'),
            symbol(t`P(A\mid B)`, '已知 B 后，A 在留下的结果里占多少', 'probability of A conditional on B', '无量纲，P(B) 必须为正'),
            symbol(t`P(A\cap B),\ P(B)`, '共同满足的分子、已知事件的分母', 'joint probability numerator, conditioning probability denominator', '均为无量纲概率')
          ],
          t`Of all shipments, \(12\%\) are both late and damaged, and \(30\%\) are late. What is the probability of damage given that a shipment is late?`,
          t`The conditioning group is late shipments, so the probability is \(\frac{0.12}{0.30}=0.40\).`,
          'Given that 后的信息放分母。分子是两个条件同时成立的比例。'
        ),
        'event-independence': section(
          [[25, 28]], [[25, 28]],
          [['独立', 'independent'], ['依赖', 'dependent'], ['互斥', 'mutually exclusive'], ['乘积分解', 'factorization']],
          [
            symbol(t`A,\ B`, '要检验是否相互独立的两个事件', 'the two events being tested for independence', '事件集合'),
            symbol(t`P(A\cap B)`, '实际的共同发生概率', 'actual joint probability', '无量纲'),
            symbol(t`P(A)P(B)`, '如果独立，交集应有的概率', 'product of the two marginal probabilities', '无量纲')
          ],
          t`Events have \(P(A)=0.4\), \(P(B)=0.5\), and \(P(A\cap B)=0.2\). Are they independent? Are they mutually exclusive?`,
          t`They are independent because \(0.2=0.4(0.5)\). They are not mutually exclusive because they can both occur with positive probability.`,
          '独立用交集等于边缘乘积验证。互斥看交集事件是否为空，有正概率共同发生即可排除互斥。'
        ),
        'total-probability': section(
          [[15, 16], 23], [[15, 16], 23],
          [['全概率公式', 'law of total probability'], ['两两互斥', 'mutually exclusive'], ['合起来穷尽', 'collectively exhaustive'], ['分支', 'branch']],
          [
            symbol(t`A_i`, '产品属于第 i 个班次的事件', 'event that the product came from shift i', '事件集合'),
            symbol(t`D`, '该件产品出现故障', 'event that the product is defective', '事件集合'),
            symbol(t`P(A_i),\ P(D\mid A_i)`, '该班次的产量占比、该班次内部故障率', 'shift share of output, within-shift defect rate', '无量纲'),
            symbol(t`P(D)`, '所有班次合起来的故障率', 'overall defect rate', '无量纲')
          ],
          t`Shift A produces \(60\%\) of output and has a \(2\%\) defect rate. Shift B has a \(5\%\) defect rate. Find the overall defect rate.`,
          t`The defect rate is \(0.60(0.02)+0.40(0.05)=0.032\), or \(3.2\%\).`,
          '先乘组占比和组内率，得到每条互斥路径的贡献，再把各组相加。'
        ),
        'bayes-reversal': section(
          [[29, 33]], [[29, 33]],
          [['贝叶斯定理', 'Bayes’ theorem'], ['基准率', 'base rate'], ['先验', 'prior probability'], ['后验', 'posterior probability'], ['真阳性率', 'true-positive rate'], ['假阳性率', 'false-positive rate']],
          [
            symbol(t`W,\ C`, '包裹受潮的事件、检测器发出警报的事件', 'wet-package event, alarm event', '事件集合'),
            symbol(t`P(W)`, '报警前全体包裹的受潮比例', 'prior probability of a wet package', '无量纲'),
            symbol(t`P(C\mid W),\ P(C\mid W^c)`, '受潮时报警的概率、干燥时误报的概率', 'true-positive and false-positive rates', '无量纲'),
            symbol(t`P(W\mid C)`, '收到报警后包裹受潮的概率', 'posterior probability of wetness given an alarm', '无量纲')
          ],
          t`Eight percent of packages are wet. An alarm sounds for \(90\%\) of wet packages and \(5\%\) of dry packages. Given an alarm, how likely is a wet package?`,
          t`The posterior probability is \(\frac{0.08(0.90)}{0.08(0.90)+0.92(0.05)}\approx0.610\).`,
          '分子是受潮且报警，总分母包括真报和误报。不能把 90% 当作后验。'
        )
      }
    },
    '03': {
      pages: 34,
      gaps: [],
      sections: {
        'outcomes-to-numbers': section(
          [[2, 5], 7], [[2, 6], 8],
          [['离散随机变量', 'discrete random variable'], ['支持集', 'support'], ['概率质量函数', 'probability mass function (PMF)'], ['有序结果', 'ordered outcome']],
          [
            symbol(t`\omega`, '三次掷币的完整正反序列', 'one ordered sequence of three tosses', '序列，无物理单位'),
            symbol(t`X,\ x`, '抽样前的正面计数变量、其某个具体取值', 'random head count, one possible realized count', '正面次数'),
            symbol(t`f(x)`, '实现 X=x 的所有序列贡献的总概率', 'probability mass at the count x', '无量纲')
          ],
          t`Toss a fair coin three times. Let \(X\) be the number of heads. List the outcomes that contribute to \(P(X=2)\) and compute the probability.`,
          t`HHT, HTH and THH contribute. Each has probability \(\frac18\), so \(P(X=2)=\frac38\).`,
          '结果指三次完整顺序，取值指规则算出的正面数。把产生同一取值的不同结果相加。'
        ),
        'pmf-to-cdf': section(
          [[6, 10]], [[7, 10]],
          [['累积分布函数', 'cumulative distribution function (CDF)'], ['恰好', 'exactly'], ['至多', 'at most'], ['至少', 'at least'], ['跳跃幅度', 'jump size'], ['左极限', 'left-hand limit']],
          [
            symbol(t`X,\ x,\ k`, '订购件数变量、实数阈值、整数阈值', 'random item count, real cutoff, integer cutoff', '件数'),
            symbol(t`f(x),\ F(x)`, '恰好等于 x 的概率、不超过 x 的累计概率', 'probability at x, probability up to and including x', '无量纲'),
            symbol(t`F(x^-)`, '严格小于 x 的累计概率', 'CDF just to the left of x', '无量纲')
          ],
          t`Let \(X\) be integer-valued. If \(F(1)=0.4\) and \(F(2)=0.8\), find \(P(X=2)\) and \(P(X\ge2)\).`,
          t`The mass at \(2\) is \(F(2)-F(1)=0.4\). The upper-tail probability is \(1-F(1)=0.6\).`,
          'Exactly 只取跳高。At least 包括门槛，所以补集止在前一个整数。',
          '原版第 10 页专门从 CDF 截点反推 PMF。批注版的阶梯示例见第 7–10 页。'
        ),
        'moments-transformations': section(
          [[11, 15]], [[11, 15]],
          [['期望值', 'expected value'], ['方差', 'variance'], ['标准差', 'standard deviation'], ['线性变换', 'linear transformation'], ['风险中性', 'risk-neutral']],
          [
            symbol(t`X,\ Y`, '原支付结果、缩放平移后的新支付结果', 'original and transformed payouts', '元，若题目另给单位按题意'),
            symbol(t`g(x)`, '对可能取值 x 施加的函数', 'transformation evaluated at a possible outcome', '取决于函数，例如平方后为元²'),
            symbol(t`\mu=E(X),\ \operatorname{Var}(X)`, '总体分布的期望位置和平方离散程度', 'distribution mean and expected squared deviation', '元、元²'),
            symbol(t`a,\ b,\ \operatorname{sd}(X)`, '倍率、固定补贴、原支付标准差', 'scaling factor, fixed shift, payout standard deviation', 'a 无量纲，b 和标准差为元')
          ],
          t`If \(E(X)=6\) dollars and \(\operatorname{Var}(X)=4\) dollars squared, find the mean and standard deviation of \(Y=5-2X\).`,
          t`\(E(Y)=5-2(6)=-7\) dollars. The standard deviation is \(|-2|\sqrt{4}=4\) dollars.`,
          '平移只改均值，标准差乘倍率绝对值。非线性函数要先分别变换每个可能结果，再加权。'
        ),
        'first-success': section(
          [[16, 22]], [[16, 22]],
          [['伯努利试验', 'Bernoulli trial'], ['成功指示变量', 'success indicator'], ['几何分布', 'geometric distribution'], ['首次成功', 'first success'], ['前若干次内', 'within the first few trials']],
          [
            symbol(t`I,\ p`, '单次成功指示、每次试验的成功概率', 'one-trial success indicator and success probability', '0/1 编码、无量纲概率'),
            symbol(t`T,\ k`, '直到首次成功所用的总次数、所问次数', 'number of trials through first success, trial index', '试验次数，含成功试验'),
            symbol(t`P(T=k),\ P(T\le k)`, '恰在第 k 次成功和前 k 次内成功的概率', 'success on trial k and by trial k', '无量纲')
          ],
          t`A person succeeds independently with probability \(0.25\) on each attempt. Find the probability that the first success is on the third attempt and the probability of success within three attempts.`,
          t`The first is \(0.75^2(0.25)=0.140625\). The second is \(1-0.75^3=0.578125\).`,
          'On the third 是失败、失败、成功。Within three 用前三次全失败的补集。',
          '用重复开始推导均值是站内补充。几何方差也见期末公式表第 2 页。'
        ),
        'counting-slots': section(
          [[23, 27]], [[23, 27]],
          [['阶乘', 'factorial'], ['排列', 'permutation'], ['组合', 'combination'], ['顺序有意义', 'order matters'], ['可区分角色', 'distinct roles']],
          [
            symbol(t`n,\ k`, '候选总人数、要选的人数', 'candidate count, chosen count', '人数'),
            symbol(t`n!`, '把 n 个不同对象全部排序的方式数', 'number of full orderings of n distinct objects', '排列数'),
            symbol(t`P(n,k),\ \binom nk`, '区分角色的有序选法数、不区分角色的选法数', 'number of ordered selections, number of unordered selections', '选法数')
          ],
          'Eight people are eligible. How many ways can you choose a chair and a vice chair? How many ways can you choose two members for identical roles?',
          t`Distinct roles give \(8(7)=56\). Identical roles give \(\binom82=28\).`,
          '角色不同就区分先后。身份相同的一组在排列中出现两次，除以二。'
        ),
        'binomial-count': section(
          [[28, 32]], [[28, 32]],
          [['二项分布', 'binomial distribution'], ['固定试验数', 'fixed number of trials'], ['成功数', 'number of successes'], ['超额', 'exceed capacity'], ['单件良率', 'per-component yield']],
          [
            symbol(t`X,\ k`, '固定次数内的成功数、所问成功次数', 'random success count, specified success count', '次数；在场地模型是到场人数'),
            symbol(t`n,\ p`, '试验次数、独立试验的共同成功概率', 'fixed trial count, common success probability', '次数、无量纲概率'),
            symbol(t`c,\ q`, '容量门槛、逆向良率问题中要求全部成功的概率', 'capacity threshold, target probability that all trials succeed', '人数、无量纲概率')
          ],
          t`A device has four independently working modules, each functioning with probability \(p\). What per-module success probability makes \(81\%\) of devices fully operational?`,
          t`All four must work, so \(p^4=0.81\). Thus \(p=\sqrt[4]{0.81}\approx0.949\).`,
          '若问给定全成功比例时单件概率，先写全成功的幂，再反解共同成功率。普通二项题则固定 p 求 X 的某个范围。',
          '第 31–32 页含合格率和反求单次良率。站内补入逆向良率的英文解题例子。'
        ),
        'model-choice': section(
          [[33, 34]], [[33, 34]],
          [['负二项分布', 'negative binomial distribution'], ['泊松分布', 'Poisson distribution'], ['超几何分布', 'hypergeometric distribution'], ['不放回抽样', 'sampling without replacement'], ['简历审计实验', 'résumé audit study']],
          [
            symbol(t`X`, '由场景定义：等待次数、到达事件数、或抽到指定类别的件数', 'trial count, arrival count, or number selected from the target category', '计数，按试验语境'),
            symbol(t`n,\ r`, '可能需要固定的试验或抽样数，以及负二项所需的目标成功数', 'fixed sample size where applicable, target number of successes', '试验数或成功数')
          ],
          'A sample of five records is drawn without replacement from a small inventory with a fixed number of flagged records. Which distribution models the number of flagged records in the sample?',
          'The hypergeometric distribution. The population composition changes after each draw, so the binomial independence assumption does not apply.',
          'Without replacement 加有限总体是超几何信号。若固定目标成功数、数尝试总次数，则用负二项。',
          '泊松和超几何对应课件第 34 页的辨认范围，课件未要求推导它们的 PMF。'
        )
      }
    },
    '04': {
      pages: 33,
      gaps: [],
      sections: {
        'density-as-limit': section(
          [[2, 5], 9], [[2, 6], 10],
          [['连续随机变量', 'continuous random variable'], ['概率密度函数', 'probability density function (PDF)'], ['支持集', 'support'], ['总面积', 'total area'], ['单点概率', 'point probability']],
          [
            symbol(t`X,\ x`, '称量误差随机量及横轴上的具体误差值', 'random weighing error and a particular horizontal-axis value', '克（g）'),
            symbol(t`f(x)`, '误差为 x 处的概率密度高度', 'probability density at the value x', '每克（g⁻¹）'),
            symbol(t`P(X=x)`, '连续变量等于某一特定值的概率', 'probability of an exact value in a continuous model', '无量纲，等于零')
          ],
          t`Can a continuous random variable have \(f(0.2)=2\) and still satisfy \(P(X=0.2)=0\)? Explain.`,
          t`Yes. The first quantity is a density height. A point has zero width, so the area for \(X=0.2\) is zero.`,
          'density height 可大于 1，probability 是面积。知道横轴单位后，密度单位取其倒数。',
          '把直方图缩箱读作密度极限是站内图解。课件展示深度测量精度和合法 PDF 的条件。'
        ),
        'probability-is-area': section(
          [[4, 9]], [[4, 10]],
          [['均匀分布', 'uniform distribution'], ['曲线下面积', 'area under the curve'], ['积分限', 'limits of integration'], ['三角形面积', 'triangular area']],
          [
            symbol(t`X,\ x`, '等待时长随机量、横轴上的等待分钟数', 'random wait time, possible wait', '分钟（min）'),
            symbol(t`a,\ b,\ c,\ d`, 'a、b 是支持端点；c、d 是事件区间端点', 'support endpoints and requested interval endpoints', '分钟（min）'),
            symbol(t`f(x),\ dx`, '单位长度的概率密度、高度所乘的极短长度', 'density per unit, infinitesimal interval width', 'min⁻¹、min，乘积无量纲')
          ],
          t`A bus wait is uniform on \([0,20]\) minutes. Find the probability of waiting between \(5\) and \(9\) minutes.`,
          t`The requested interval has length \(4\) minutes in a \(20\)-minute support, so the probability is \(\frac{4}{20}=0.20\).`,
          '先取事件区间和支持集的交集，再积分。均匀时也可用长度比。'
        ),
        'cdf-and-quantiles': section(
          [[10, 14], 26], [[11, 14], 26],
          [['累计概率', 'cumulative probability'], ['左尾概率', 'left-tail probability'], ['分位数', 'quantile'], ['第 p 百分位数', 'p-th percentile']],
          [
            symbol(t`X,\ x`, '等待时间及截至该时间的截止点', 'random wait and its cutoff', '分钟（min）'),
            symbol(t`F(x)`, '截至 x 分钟累计的面积', 'probability accumulated up through x', '无量纲'),
            symbol(t`f(s),\ p,\ x_p`, '积分位置 s 的密度、目标左侧比例和对应分位数', 'density at integration variable s, target left-tail share and quantile', 'min⁻¹、无量纲、min')
          ],
          t`Suppose \(F(3)=0.25\) and \(F(6)=0.75\). Find \(P(3<X\le 6)\) and identify the \(75\)th percentile if the CDF is strictly increasing near \(6\).`,
          t`The interval probability is \(0.75-0.25=0.50\). The \(75\)th percentile is \(6\).`,
          '区间题用两个累计概率相减，百分位题从目标左侧面积反查横坐标。',
          '任意分位数的反查从第 26 页的标准正态分位数思想推广。批注版第 11–14 页使用同一累计定义。'
        ),
        'continuous-mean-variance': section(
          [[15, 18]], [[15, 18]],
          [['连续期望', 'expected value of a continuous variable'], ['二阶矩', 'second moment'], ['总体方差', 'population variance'], ['标准差', 'standard deviation']],
          [
            symbol(t`X,\ x`, '时长变量与积分使用的具体时长', 'random duration and its integration value', '分钟（min）'),
            symbol(t`f(x)\,dx`, '极窄时间段中的概率权重', 'probability weight of a small duration interval', '无量纲'),
            symbol(t`\mu,\ E(X^2),\ \sigma^2,\ \sigma`, '均值、原点二阶矩、方差、标准差', 'mean, second raw moment, variance, standard deviation', 'min、min²、min²、min'),
            symbol(t`Y=aX+b`, '线性换算后得到的新变量', 'linearly transformed duration', '按换算后的单位；倍率由两种单位的关系确定')
          ],
          t`A duration has \(E(X)=3\) minutes and \(E(X^2)=12\) minutes squared. Find the variance and standard deviation.`,
          t`\(\operatorname{Var}(X)=12-3^2=3\) minutes squared. The standard deviation is \(\sqrt{3}\) minutes.`,
          'E(X²) 是先平方再取期望，均值平方才是最后扣掉的项。',
          '线性变换沿用第 03 章第 13 页的规律，本章第 15–18 页给出连续型计算。'
        ),
        'normal-standardization': section(
          [[19, 25], [27, 28]], [[19, 25], [27, 28]],
          [['正态分布', 'normal distribution'], ['总体均值', 'population mean'], ['总体标准差', 'population standard deviation'], ['标准化', 'standardization'], ['标准正态累积概率表', 'standard normal cumulative table']],
          [
            symbol(t`X,\ x`, '原单位下的分数随机量与某个分数门槛', 'random score and a cutoff in original units', '分数（points）'),
            symbol(t`\mu,\ \sigma`, '分数总体的均值和标准差。本课 N 的第二项是标准差', 'mean and standard deviation; the second parameter in this course is the standard deviation', '分数（points）'),
            symbol(t`Z,\ z,\ \Phi(z)`, '标准化后的随机量、距均值几个标准差、截至 z 的左尾概率', 'standardized variable, standard-score cutoff, and left-tail probability', '均无量纲')
          ],
          t`In the course notation \(X\sim N(100,15)\), find \(P(X>115)\) given \(\Phi(1)=0.8413\).`,
          t`The cutoff corresponds to \(z=\frac{115-100}{15}=1\). The upper-tail probability is \(1-\Phi(1)=0.1587\).`,
          '先看本课以标准差作为第二参数。Above 是右尾，按 Z 表给的左尾取补。'
        ),
        'inverse-normal': section(
          [26, [29, 30]], [26, [29, 30]],
          [['上尾面积', 'upper-tail area'], ['下尾面积', 'lower-tail area'], ['临界值', 'critical value'], ['原量尺', 'original measurement scale'], ['百分位排名', 'percentile rank']],
          [
            symbol(t`p,\ \alpha`, 'p 是阈值左侧的比例；α 用作所留上尾面积', 'left cumulative probability and an upper-tail area', '无量纲'),
            symbol(t`z_p=\Phi^{-1}(p)`, 'p 对应的标准正态分位门槛', 'standard-normal cutoff with left area p', '无量纲'),
            symbol(t`x_p=\mu+\sigma z_p`, '换回原始分数或测量的门槛', 'quantile in the original units', '与 X 同单位，例题用分数'),
            symbol(t`\mu,\ \sigma`, '所比较的参考总体均值和标准差', 'mean and standard deviation of the reference population', '与 X 同单位')
          ],
          t`The reference population has scores \(N(100,15)\). What cutoff marks the highest \(10\%\), and which distribution should you use to rank a different school’s mean against this population? Use \(\Phi(1.282)\approx0.90\).`,
          t`The cutoff is \(100+15(1.282)\approx119.2\). Use the reference population’s normal distribution to find the percentile rank of the other school’s mean.`,
          '前 10% 对应左边 90%。比较另一组均值的百分位，标准化分母仍来自被用作参照的总体。'
        ),
        'heavy-tails-and-family': section(
          [[31, 33]], [[31, 33]],
          [['幂律', 'power law'], ['重尾', 'heavy tail'], ['对数坐标', 'logarithmic scale'], ['卡方分布', 'chi-square distribution'], ['自由度', 'degrees of freedom'], ['F 分布', 'F distribution']],
          [
            symbol(t`X,\ k`, '正的规模变量、幂律密度衰减的指数', 'positive size variable, power-law density exponent', '规模单位随题目，k 无量纲'),
            symbol(t`Z_j,\ U,\ V`, '标准正态量、由独立标准正态平方和构成的卡方随机量', 'standard normals and chi-square variables formed by sums of squares', '均无量纲'),
            symbol(t`\nu,\ m`, '卡方自由度，独立平方项的数目', 'degrees of freedom, counts of independent squared normals', '自由度计数'),
            symbol(t`T,\ F`, '按自由度标准化后的比值统计量', 't statistic and F ratio formed with degree-of-freedom scaling', '均无量纲')
          ],
          t`A density is proportional to \(x^{-3}\) over its support. By what factor does its density change when \(x\) doubles?`,
          t`It is multiplied by \(2^{-3}=\frac18\), as long as both values are in the modeled support.`,
          '代入双倍横坐标，比较新旧密度。卡方、t 和 F 要能辨认构成方式及自由度。',
          '课件说明幂律的比例缩放和其他分布的构造。站内 x≥1 的归一化和尾概率积分为拓展。'
        )
      }
    },
    '05': {
      pages: 23,
      gaps: [],
      sections: {
        'joint-cells': section(
          [[3, 7]], [[3, 8]],
          [['联合分布', 'joint distribution'], ['边际分布', 'marginal distribution'], ['边际累计概率', 'marginal cumulative probability'], ['主对角线', 'main diagonal']],
          [
            symbol(t`X,\ Y`, '学员的操作等级和书面等级，课件例为夫妻教育等级', 'practical and written skill levels; spouses’ education levels in the slides', '有序等级编码'),
            symbol(t`x,\ y`, '被指定的操作和书面等级', 'particular practical and written levels', '有序等级编码'),
            symbol(t`f_{X,Y}(x,y)`, '同时落在这两种等级的格子概率', 'joint probability mass for the pair of levels', '无量纲'),
            symbol(t`f_X(x),\ f_Y(y),\ F_X(x)`, '各自的边际概率及 X 的边际累计概率', 'marginal masses and marginal CDF for X', '无量纲')
          ],
          t`A joint table puts \(X\) in columns and \(Y\) in rows. How would you calculate \(P(X=2)\) and \(P(X\ge Y)\)?`,
          t`Sum the entire column \(X=2\) for the marginal probability. Sum all cells whose column value is at least their row value for \(P(X\ge Y)\), including the diagonal.`,
          '先认行列分别是谁。Marginal 只限制一个量，跨另一维求和；比较两个量要逐格核对不等式。'
        ),
        'renormalize-condition': section(
          [[17, 23]], [[17, 23]],
          [['条件分布', 'conditional distribution'], ['重新归一化', 'renormalization'], ['条件期望', 'conditional expectation'], ['条件期望函数', 'conditional expectation function (CEF)'], ['指示变量', 'indicator variable']],
          [
            symbol(t`X,\ Y`, '网站的操作等级和书面等级。课件就业例里 X 是子女数，Y 是就业指标', 'practical and written skill levels; number of children and employment indicator in the slides', '等级编码，或子女数与 0/1 指标'),
            symbol(t`f_X(x)`, '已给定 X 这一列原先占全体的比例', 'marginal mass of the conditioning column', '无量纲概率'),
            symbol(t`f_{Y\mid X}(y\mid x)`, '固定 X 后在 Y 取值间重新归一化的概率', 'conditional mass over Y given X', '无量纲概率'),
            symbol(t`E(Y\mid X=x)`, '固定操作等级后该列人员书面等级的平均值', 'mean written level among people with practical level x', '沿用 Y 的编码单位；Y 为指标时等于条件比例')
          ],
          t`Suppose \(Y\) is an employment indicator. Given \(P(X=2,Y=1)=0.28\) and \(P(X=2)=0.40\), find \(E(Y\mid X=2)\).`,
          t`The conditional mean of this indicator is the conditional chance of employment, \(\frac{0.28}{0.40}=0.70\).`,
          '在给定列内用全列总概率重新做分母。指标均值等于取一的条件概率。'
        ),
        'independence-by-factorization': section(
          [4, [6, 7], 21], [[4, 5], [7, 8], 21],
          [['独立随机变量', 'independent random variables'], ['逐格因子分解', 'cell-by-cell factorization'], ['边际概率乘积', 'product of marginal probabilities']],
          [
            symbol(t`X,\ Y`, '两台设备是否运行的指示变量', 'operating indicators for the two devices', '分别为 0/1'),
            symbol(t`f_X(x)f_Y(y)`, '独立假设下每格应有的联合概率', 'joint probability expected in the cell under independence', '无量纲'),
            symbol(t`X\perp Y`, '整个联合分布满足独立', 'X and Y are independent for every possible pair', '分布的逻辑性质')
          ],
          t`Suppose \(P(X=1)=P(Y=1)=0.5\), but \(P(X=1,Y=1)=0.40\). Are the indicators independent?`,
          t`No. Independence would require \(P(X=1,Y=1)=0.5(0.5)=0.25\), which differs from \(0.40\).`,
          '证明独立需要所有格成立，找一格不成立就能否定。边际相同可以对应不同的联合表。'
        ),
        'covariance-and-correlation': section(
          [[9, 13]], [[10, 13]],
          [['总体协方差', 'population covariance'], ['总体相关系数', 'population correlation coefficient'], ['不相关', 'uncorrelated'], ['非线性依赖', 'nonlinear dependence']],
          [
            symbol(t`X,\ Y`, '一对随机测量的第一项和第二项', 'first and second random measurements in a pair', '各沿用第一项和第二项的原单位'),
            symbol(t`\mu_X,\ \mu_Y,\ \sigma_X,\ \sigma_Y`, '两项的总体均值与总体标准差', 'the two population means and standard deviations', '各沿用对应变量原单位'),
            symbol(t`E(XY),\ \operatorname{Cov}(X,Y)`, '乘积的均值、共同偏离的有符号均值', 'expected product, expected product of centered deviations', 'X 与 Y 的单位乘积'),
            symbol(t`\rho_{XY}`, '用两个总体标准差归一化的线性相关系数', 'correlation standardized by both population standard deviations', '无量纲')
          ],
          t`Suppose \(\operatorname{Cov}(X,Y)=0\). Must the variables be independent? Does exchanging \(X\) and \(Y\) change the covariance?`,
          t`Zero covariance does not imply independence; for example, symmetric \(X\) can have zero covariance with \(Y=X^2\). Exchanging the two variables leaves the covariance unchanged.`,
          'Uncorrelated 只说线性共同变动为零。Cov(X,Y) 与 Cov(Y,X) 相等，因为每一项都是两个偏差的乘积。'
        ),
        'linear-combinations': section(
          [[10, 11], [14, 16]], [[10, 11], [14, 16]],
          [['线性组合', 'linear combination'], ['交叉项', 'cross term'], ['投资组合回报', 'portfolio return'], ['投资组合风险', 'portfolio risk']],
          [
            symbol(t`X,\ Y`, '两项资产回报或两个待组合的随机量', 'two asset returns, or any two quantities being combined', '投资例为回报的百分比数值'),
            symbol(t`a,\ b`, '加权系数，差值中第二项系数为负', 'combination weights; the second weight is negative for a difference', '投资权重无量纲'),
            symbol(t`\rho,\ \sigma_X,\ \sigma_Y`, '两资产相关与各自的波动尺度', 'correlation and the two return standard deviations', '相关无量纲、标准差可用百分点'),
            symbol(t`2ab\rho\sigma_X\sigma_Y`, '组合方差中来自共同变动的交叉项', 'covariance cross term in combination variance', '若标准差用百分点，此项为百分点²')
          ],
          t`Two returns have standard deviations \(2\) and \(3\) percentage points and correlation \(0.5\). Find \(\operatorname{Var}(X-Y)\).`,
          t`Their covariance is \(0.5(2)(3)=3\). Thus \(\operatorname{Var}(X-Y)=2^2+3^2-2(3)=7\) percentage points squared.`,
          '相减时两个自身方差仍相加，协方差交叉项带负号。若问组合标准差，要再开平方。'
        ),
        'joint-density-volume': section(
          [8], [9],
          [['联合密度', 'joint density'], ['曲面下体积', 'volume under the surface'], ['联合支持区域', 'joint support region'], ['边际密度', 'marginal density']],
          [
            symbol(t`X,\ Y`, '柜台忙碌比例、自助机忙碌比例', 'counter busy share, kiosk busy share', '两个比例都无量纲'),
            symbol(t`x,\ y,\ A`, '两个具体比例以及所问的二维区域', 'particular shares and the two-dimensional event region', '比例坐标与区域'),
            symbol(t`f_{X,Y}(x,y)`, '联合支持上方的密度高度，积分给事件概率', 'density height above a joint outcome', '一般为两个变量单位乘积的倒数；本例无量纲'),
            symbol(t`f_X(x)`, '把 Y 方向的密度积分掉得出的边际密度', 'marginal density obtained by integrating out Y', '一般为 X 单位的倒数')
          ],
          t`The joint density is constant at \(1\) over the unit square. What is the probability of \(X\le0.5\) and \(Y\le0.6\)?`,
          t`The volume is density height times the rectangle’s area: \(1(0.5)(0.6)=0.30\).`,
          '先圈底部区域。高度相同才可把面积乘密度直接算体积，一般事件概率要按密度加权。',
          '课件要求理解联合密度曲面与概率体积，不要求手算二重积分。边际积分和非平坦图是站内拓展。'
        )
      }
    }
  };
})();
