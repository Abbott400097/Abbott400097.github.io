'use strict';

window.InstructorAnswers = (() => {
  const t = String.raw;
  const answers = {};
  function add(question, pages, rows, note) {
    const id = String(question);
    const parts = rows.map(([en, zh], index) => ({
      id: rows.length === 1 ? id : id + '.' + (index + 1),
      en,
      zh,
    }));
    answers[id] = note ? { parts, pages, note } : { parts, pages };
  }

  add(1, [1, 2], [
    [t`(c) U.S. adults aged \(16\) or older, as defined in the question.`, t`总体包括所有符合口径的美国成年人，既包括就业者，也包括未就业者。`],
    [t`(c) The population proportion of U.S. adults who are employed.`, t`所求参数是总体就业人数除以总体成年人数，用 \(p\) 表示。`],
    [t`(d) The sample proportion of surveyed adults who are employed.`, t`估计量 \(\hat p\) 是从样本计算比例的规则，\(0.589\) 是一次抽样得到的估计值。`],
    [t`(b) The estimated July 2026 employment–population ratio is \(58.9\%\).`, t`样本比例是 \(\hat p=0.589=58.9\%\)，仍有抽样误差。`],
  ], t`两份 PDF 的主数据相同。题面历史比较中的 “\(0.596\) percent” 应按比例 \(0.596=59.6\%\) 阅读。 Both PDFs use \(0.589\) for July 2026. The historical figure \(0.596\) is a proportion, or \(59.6\%\).`);

  add(2, [2], [
    [t`(a) \(P(B\cap A^c)=0.5-0.3=0.2\).`, t`从第二个路口停车事件 \(B\) 中扣掉两处都要停的交集。`],
    [t`(c) \(P((A\cup B)^c)=1-(0.4+0.5-0.3)=0.4\).`, t`先用容斥算至少停一次，再取补集。`],
  ]);

  add(3, [3], [
    [t`The posterior probability is \(\frac{0.95(0.45)}{0.95(0.45)+0.01(0.55)}\approx0.9873\).`, t`贝叶斯定理的分母要包括垃圾邮件被标记的真阳性，以及正常邮件被标记的假阳性。`],
  ]);

  add(4, [3, 4], [
    [t`\(f(3)=\frac{3}{16}\). The ordered outcomes are \((3,3),(3,4),(4,3)\).`, t`两骰均至少为 \(3\)，且至少一颗为 \(3\)。十六个等可能结果里有三个。`],
    [t`\(F(3)=\frac{15}{16}\). Only \((4,4)\) has a minimum above \(3\).`, t`\(F(3)=P(N\le3)\)，因此从 \(1\) 扣掉 \(P(N=4)=\frac{1}{16}\)。`],
    [t`\(E(N)=\frac{1(7)+2(5)+3(3)+4(1)}{16}=1.875\).`, t`最小值为 \(1,2,3,4\) 的配对数为 \(7,5,3,1\)，按其概率加权。`],
    [t`PMF at \(1,2,3,4\): \(\frac{1}{16}(7,5,3,1)\). CDF on \((-\infty,1),[1,2),[2,3),[3,4),[4,\infty)\): \(\frac{1}{16}(0,7,12,15,16)\).`, t`PMF 只在四个支撑点画柱或点。CDF 在整数处跃升，含右侧高度，阶梯段覆盖到下一个整数之前。`],
  ]);

  add(5, [4], [
    [t`\(P(X=4)=(0.568)^3(0.432)\approx0.0792\).`, t`前三投都没进，第四投第一次进。四次独立，按指定顺序相乘。`],
    [t`\(P(X>4)=(0.568)^4\approx0.1041\).`, t`超过四次才进意味着前四投全没进，第五投可以进，也可以未进。`],
  ]);

  add(6, [4, 5], [
    [t`\(\binom{10}{4}(0.2)^4(0.8)^6\approx0.0881\).`, t`任猜二项模型取 \(n=10,p=\frac{1}{5},k=4\)。组合数选择四道答对的位置。`],
    [t`\(\sum_{k=0}^{2}\binom{10}{k}(0.2)^k(0.8)^{10-k}\approx0.6778\).`, t`「至多二题」把答对零、一、二题三项相加。`],
    [t`\((0.2)^{10}=1.024\times10^{-7}\).`, t`满分只有十题全对这一种成功位置组合。`],
    [t`(d) \(10(0.8)^9(0.2)+(0.8)^{10}\approx0.3758\).`, t`至少 \(90\%\) 即答对九或十题，把二项分布这两点相加。`],
  ]);

  add(7, [5, 6], [
    [t`\(P(X=5,M=3)=\frac{2}{16}=\frac{1}{8}\), from \((2,3),(3,2)\).`, t`同时限制和值及最大值，留下两种有序结果。`],
    [t`\(P(X\le4,M\le3)=\frac{6}{16}=\frac{3}{8}\).`, t`和依次为 \(2,3,4\) 时有 \(1,2,3\) 种，且这些结果的最大值都不超过 \(3\)。`],
    [t`The PMF of \(M\) at \(1,2,3,4\) is \(\frac{1}{16}(1,3,5,7)\). Thus \(f_M(3)=\frac{5}{16}\).`, t`最大值恰为 \(m\) 的结果数是两颗都不超过 \(m\) 的 \(m^2\)，减 \((m-1)^2\)。`],
    [t`\(F_M(3)=P(M\le3)=\left(\frac{3}{4}\right)^2=\frac{9}{16}\).`, t`两颗各自不超过 \(3\) 才能使最大值不超过 \(3\)。`],
    [t`Given \(M=3\), \(X=4,5,6\) have probabilities \(\frac{2}{5},\frac{2}{5},\frac{1}{5}\). Therefore \(P(X=5\mid M=3)=\frac{2}{5}\).`, t`只在最大值为 \(3\) 的五个结果里计数，和为 \(5\) 的两个结果占 \(\frac{2}{5}\)。`],
    [t`\(E(X\mid M=3)=4\left(\frac{2}{5}\right)+5\left(\frac{2}{5}\right)+6\left(\frac{1}{5}\right)=4.8\).`, t`用条件 PMF 的权重求加权和，分母已经从十六种结果缩小为五种。`],
  ]);

  add(8, [6, 7], [
    [t`One more year of age is associated with \(0.05\) more predicted children, holding race/ethnicity and college status fixed.`, t`年龄没有参与交互，控制其他变量时各组每多一岁的预测差均为 \(+0.05\) 个孩子。`],
    [t`Among women without a college degree of the same age, the prediction is \(0.34\) children higher for Hispanic women than for White non-Hispanic women.`, t`Hispanic 主系数在 college 指示值为零时解释，基准族裔是非西语裔白人。`],
    [t`White non-Hispanic college graduates have \(0.17\) fewer predicted children at the same age.`, t`基准组所有族裔指示值为零，大学学历差等于主系数 \(-0.17\)。`],
    [t`Black non-Hispanic college graduates have \(0.40\) fewer predicted children at the same age.`, t`学历差是主系数加本组交互，\(-0.17-0.23=-0.40\)。`],
    [t`Hispanic college graduates have \(0.63\) fewer predicted children at the same age.`, t`学历差是 \(-0.17-0.46=-0.63\)。`],
  ]);

  add(9, [7, 8], [
    [t`Women have a predicted probability of moving \(1.2\) percentage points lower than men, holding the other regressors fixed.`, t`线性概率模型中 female 的系数 \(-0.012\) 是概率单位，乘 \(100\) 得 \(-1.2\) 个百分点。`],
    [t`\(-0.028+2(0.00027)(40)=-0.0064\), or \(-0.64\) percentage points per year at age \(40\).`, t`对年龄求偏导。没有年龄和其他特征的交互，因此此处无需再代族裔、性别或教育。`],
    [t`(e) U-shaped, with a minimum at age \(\frac{0.028}{2\cdot0.00027}\approx51.85\).`, t`二阶导正，导数从负转正，转折点在样本年龄 \(25\) 至 \(54\) 岁内。`],
  ]);

  add(10, [8, 9], [
    [t`Hispanic workers have a predicted self-employment probability \(0.55\) percentage points lower than White non-Hispanic workers with the same sex, age, and education.`, t`以非西语裔白人为组别基准，\(-0.0055\) 概率单位等于 \(-0.55\) 个百分点。`],
    [t`The predicted maximum is at \(\frac{0.00963}{2\cdot0.000087}\approx55.34\) years.`, t`令一阶导 \(0.00963-0.000174\,age=0\)，二阶导为负，所以是最大值。`],
    [t`(d) Increasing at a decreasing rate over ages \(25\)–\(54\).`, t`样本年龄均在约 \(55.34\) 岁的最大值之前，边际效应为正且随年龄下降。`],
  ]);

  add(11, [9, 10, 11, 12], [
    [t`(a) The residual is \(35-[15.153+0.714(40)]=-8.713\).`, t`实测分数减拟合值，实际低于预测，因此是负数。`],
    [t`(d) The population error \(u\) is unobserved.`, t`计算真实误差需要总体直线的未知参数。残差使用的是样本拟合线。`],
    [t`(b) For \(H_0:\beta_1=1\), \(t=\frac{0.714-1}{0.0082}=-34.88\).`, t`题目只检验斜率的一对一关系。整条线若恰为 \(y=x\)，还要检验截距等于零。`],
    [t`(c) The estimated slope stays at \(0.714\).`, t`把两个轴都除以 \(100\)，斜率乘倍率之比 \(\frac{\frac{1}{100}}{\frac{1}{100}}=1\)。`],
    [t`(c) \(R^2\) is unchanged.`, t`残差平方和与总平方和都乘 \(\frac{1}{100^2}\)，所以它们的比值不变。`],
    [t`(b) The residual standard deviation is divided by \(100\).`, t`残差与因变量单位相同，所有残差都缩小为原来的 \(\frac{1}{100}\)。`],
    [t`(c) The slope standard error is unchanged.`, t`分子残差标准差与分母 \(x\) 离差的根平方和同时除以 \(100\)，正好抵消。`],
    [t`Key's intended answer (b): it decreases if science has a positive partial coefficient and is positively associated with reading. With only the stated pairwise correlations, (d) is defensible.`, t`短式减长式 \(=\hat\beta_{\mathrm{science,long}}\hat\delta\)。阅读与科学的相关支持 \(\hat\delta>0\)，科学控制阅读后的系数仍需额外假设，才能判定加入科学后阅读系数下降。`],
    [t`(a) lm1 <- lm(math ~ read + science, data = testscores).`, t`加两个解释变量用加号。用乘号会额外加入交互。`],
  ], t`11.8 的教师答案隐含「科学的偏回归系数为正」。在只给两两正相关的严格读法下，下降并非必然。 For 11.8 the key assumes a positive partial coefficient on science.`);

  add(12, [12, 13], [
    [t`(b) A one-percentage-point higher market excess return predicts a \(0.900\)-percentage-point higher energy excess return.`, t`横纵变量都以百分数数值输入，所以原单位一步是一个百分点。`],
    [t`(d) Energy returns are less responsive than the one-for-one market benchmark because \(0.900<1\).`, t`比较的是市场基准斜率 \(1\)。估计值小于 \(1\)，市场波动一个百分点时该行业预测变化较小。`],
    [t`(b) \(t=\frac{0.900-1}{0.033}=-3.03\).`, t`题目的一对一响应就用 \(H_0:\beta_1=1\)，分子减 \(1\) 而不是减 \(0\)。`],
  ]);

  add(13, [13, 14], [
    [t`\(H_0:\mu=0.30\), \(H_a:\mu\ne0.30\), where \(\mu\) is the mean U.S. poverty gap among people in poverty.`, t`「与基准一致吗」在此使用双侧检验。参数是贫困群体中的平均贫困缺口。`],
    [t`\(t=\frac{0.35-0.30}{\frac{0.20}{\sqrt{160}}}\approx3.162\).`, t`比较样本均值与假设值，分母用样本标准差除以 \(\sqrt n\)。`],
    [t`For \(159\) degrees of freedom the two-sided \(10\%\) cutoff is about \(1.6545\), with rejection below \(-1.6545\) or above \(1.6545\).`, t`双尾各占 \(0.05\)。教师键用最接近的表格行得到约 \(1.653\)，结论相同。`],
    [t`Reject \(H_0\). The U.S. mean differs from \(0.30\) at the \(10\%\) level.`, t`\(|3.162|\) 大于临界值，且样本方向为平均缺口更高。`],
  ]);

  add(14, [14, 15, 16], [
    [t`(a) \(12-[6.06+0.580(14)]=-2.18\) years.`, t`先用丈夫的教育年数算妻子的预测教育，再用妻子的实际值减预测值。`],
    [t`(d) The population error \(u\) cannot be determined.`, t`总体误差依赖未知的总体截距与斜率。观察到的是样本残差。`],
    [t`(a) Yes. The positive slope is consistent with educational assortative matching.`, t`丈夫教育较高时，妻子的预测教育也较高，符合按教育正向选择的现象。`],
    [t`(b) \(H_0:\beta_1=0\).`, t`随机配对下，两个教育量不应系统线性共同变化。`],
    [t`(c) \(H_0:\beta_1=1\).`, t`斜率的一对一条件是 \(1\)。教育年数要完全相等时，还涉及截距为零和无未解释差异。`],
    [t`(d) \(t=\frac{0.580-1}{0.0006}=-700\).`, t`针对斜率等于 \(1\) 做检验，并用同一系数的标准误。`],
    [t`(c) \(R^2=0.35\) to the reported precision.`, t`带截距的简单回归中 \(R^2=r^2\)，互换两变量不改相关的平方。`],
    [t`(a) is the listed choice for the sign and lack of an exact magnitude. The rounded statistics imply a reverse slope of about \(\frac{0.35}{0.580}=0.603\).`, t`正向与反向斜率乘积等于 \(r^2=R^2\)，所以能从显示数字估得约 \(0.60\)。四舍五入使精确斜率未知，选项没有列出这个近似值。`],
  ], t`14.8 的选项 (a) 符合准确正号和「无法得精确值」的读法，但可用公布的 \(R^2\) 估算反向斜率。 The rounded figures allow an approximate reverse slope even though they do not determine its exact magnitude.`);

  add(15, [17], [
    [t`(a) \(H_0:\beta_{\mathrm{West}}=0\), against \(\beta_{\mathrm{West}}\ne0\).`, t`东北是参照组，West 的系数就是固定城市化状态和隔离度后的西部减东北。`],
    [t`\(t=\frac{-1.612-0}{0.326}\approx-4.945\).`, t`用 West 的估计值和标准误，减零假设给定的系数值。`],
    [t`Reject at \(1\%\). \(|t|=4.945\) is above the two-sided cutoff of about \(2.58\) with \(702\) degrees of freedom.`, t`样本数 \(709\)，解释项 \(6\)，自由度 \(709-6-1=702\)。教师表格近似临界值 \(2.586\)，仍拒绝。`],
    [t`The rural prediction decreases by \(1.364\) mobility percentile points.`, t`令 urban 为零，再乘隔离度增量，\((-13.64)(0.10)=-1.364\)。`],
    [t`The urban prediction decreases by \(1.1273\) mobility percentile points.`, t`城市斜率为 \(-13.64+2.367=-11.273\)，乘 \(0.10\) 得 \(-1.1273\)。`],
  ]);

  add(16, [18, 19], [
    [t`(c) Approximately \(0.665\) years higher in 1997 for a \(10\%\) increase in GDP per capita.`, t`1997 年指标为零，半对数斜率 \(6.65\)，按题意的小变化近似乘 \(0.10\)。`],
    [t`(d) \(p<0.01\), since \(t=\frac{6.65}{0.32}\approx20.78\).`, t`在基准年份直接检验 log GDP 主系数等于零，统计量远超常见双侧临界值。`],
    [t`(c) The coefficient is the predicted year difference at \(\ln(\mathrm{GDPpc})=0\), or \(\mathrm{GDPpc}=1\) dollar.`, t`含交互时年份差随收入变动。年份主系数只适用于人均 GDP 为 \(1\) 美元的比较，通常脱离样本的经济含义。`],
    [t`(d) Omitted variables, such as schooling, can affect life expectancy and be correlated with GDP per capita.`, t`控制年份与交互没有排除教育等混杂因素，斜率是预测关联。`],
    [t`(c) Approximately \(0.544\) years higher in 2017 for a \(10\%\) GDP-per-capita increase.`, t`2017 年的实际对数斜率为 \(6.65-1.21=5.44\)，乘 \(0.10\)。`],
    [t`\(H_0:\beta_{\text{interaction}}=0\) versus \(\ne0\). \(t=\frac{-1.21}{0.47}=-2.574\). With \(344\) df, cutoff \(\approx1.65\), so reject at \(10\%\).`, t`两年对收入的斜率差是交互项。绝对统计量超过双侧临界值，数据支持斜率有差异。`],
  ]);

  add(17, [20, 21], [
    [t`Using the requested linear approximation, predicted men's record time increases about \(109.2\%\).`, t`双对数弹性 \(1.092\) 乘输入相对变化 \(100\%\)。翻倍不是小变化，因此这里要按题目明确指定的课堂近似作答。`],
    [t`The slope remains \(1.092\).`, t`距离单位从公里换成米，只使对数输入加常数 \(\ln1000\)，所以只改拟合截距。`],
    [t`Using the requested approximation, predicted women's record time increases about \(108.6\%\).`, t`女子斜率为 \(1.092-0.006=1.086\)，乘 \(100\%\)。`],
    [t`For equal elasticities, \(H_0:\beta_{\text{interaction}}=0\) and \(t=\frac{-0.006}{0.012}=-0.50\).`, t`教师键把「关系相同」具体解释为斜率相同。如果要比较整条拟合线，还要联立检验 female 主项为零。`],
    [t`(b) No. \(|-0.50|<t_{20,0.05}\approx1.725\).`, t`\(n=24\) 且解释项 \(k=3\)，自由度 \(20\)。在 \(10\%\) 水平不能拒绝弹性相同。`],
  ], t`17.4 按教师键检验两组斜率。整条关系相同会另要求截距差为零。 The key treats “same relationship” as equal slopes.`);

  add(18, [21], [
    [t`(a) lm1 <- lm(bp ~ insurance * female, data = oregon).`, t`R 公式的星号建立 insurance、female 两个主效应与交互项，允许保险效应随组别而异。`],
  ]);

  add(19, [22], [
    [t`(b) The treatment or explanatory variable \(x\) is randomly assigned within the sample.`, t`随机分配处理让不同处理组在事前可比。随机抽样本身只针对代表性。`],
  ]);

  add(20, [22], [
    [t`(c) OLS chooses coefficients to minimize the sum of squared residuals.`, t`按因变量方向计算每条 \(y_i-\hat y_i\)，平方后相加并最小化。`],
  ]);

  add(21, [22, 23], [
    [t`\(P(X_i=2)=0.70\).`, t`总体里预测通胀为 \(2\%\) 的比例为 \(0.70\)。`],
    [t`\(P(X_i=3)=0.30\).`, t`单个预测者预计 \(3\%\) 的概率就是该类占比。`],
    [t`\(P(\bar X=2)=0.7^4=0.2401\).`, t`记 \(K\) 为四人中预测 \(3\%\) 的人数，则 \(\bar X=2+\frac{K}{4}\)，此小问取 \(K=0\)。`],
    [t`\(P(\bar X=2.25)=\binom41(0.3)(0.7)^3=0.4116\).`, t`样本平均为 \(2.25\%\) 对应一人预计 \(3\%\)。`],
    [t`\(P(\bar X=2.50)=\binom42(0.3)^2(0.7)^2=0.2646\).`, t`平均值居中意味着两人预计 \(3\%\)。`],
    [t`\(P(\bar X=2.75)=\binom43(0.3)^3(0.7)=0.0756\).`, t`有三个 \(3\%\) 的预测与一个 \(2\%\) 的预测。`],
    [t`\(P(\bar X=3)=0.3^4=0.0081\). The five masses sum to \(1\).`, t`样本最大均值需要四人都选 \(3\%\)。五种样本均值穷尽了所有 \(K\)。`],
    [t`\(E(X_i)=2(0.7)+3(0.3)=2.3\).`, t`用单个预测的 PMF 对 \(2\) 和 \(3\) 加权。结果单位是通胀的百分数数值。`],
    [t`\(E(\bar X)=2.3\).`, t`每个 \(X_i\) 的期望相同，利用期望线性性，平均四项的期望仍是 \(2.3\)。`],
    [t`\(\operatorname{sd}(X_i)=\sqrt{0.3(0.7)}\approx0.4583\).`, t`\(X_i=2+B_i\)，平移不改方差。\(B_i\) 是成功概率 \(0.3\) 的 Bernoulli 变量。`],
    [t`\(\operatorname{sd}(\bar X)=\frac{0.4583}{\sqrt{4}}\approx0.2291\).`, t`独立抽样使平均值的标准差等于个体标准差除以 \(\sqrt n\)。`],
  ]);

  add(22, [24, 25], [
    [t`At \(\hat p=0,\frac{1}{3},\frac{2}{3},1\), the probabilities are \(0.512,0.384,0.096,0.008\), respectively.`, t`成功次数 \(K\sim\operatorname{Binomial}(3,0.2)\)，样本比例是 \(\frac{K}{3}\)，所以用 \(K\) 的四个二项概率。`],
    [t`\(\operatorname{sd}(\hat p)=\sqrt{\frac{0.2(0.8)}{3}}\approx0.2309\).`, t`一个样本指示量方差为 \(0.2(0.8)\)。独立平均三个指示量后方差除以 \(3\)。`],
    [t`(a) \(X_1\) is Bernoulli with parameter \(0.2\).`, t`它只记录一个学生是否参加。二项分布计的是多次试验的成功总数。`],
    [t`(d) \(P\!\left(\hat p=\frac{1}{3}\right)=3(0.2)(0.8)^2=0.384\).`, t`比例等于 \(\frac{1}{3}\) 意味着恰好一人参加，共有三个成功位置可选。`],
    [t`(c) The standard deviation is approximately \(0.231\).`, t`直接用 \(\sqrt{\frac{p(1-p)}{n}}\)，无需先求 PMF。`],
  ]);

  add(23, [25, 26], [
    [t`With rows and columns \(0,1,2\), the joint PMF is \(\frac1{16}\begin{pmatrix}1&2&1\\2&4&2\\1&2&1\end{pmatrix}\).`, t`每对双胞胎中女孩数的 PMF 为 \(\frac{1}{4}(1,2,1)\)。独立抽两对，联合表等于两个边际概率的乘积。`],
    [t`At \(\bar X=0,0.5,1,1.5,2\), the PMF is \(\frac{1}{16}(1,4,6,4,1)\).`, t`四次独立出生的女孩总数为 \(\operatorname{Binomial}(4,0.5)\)，每对的平均女孩数等于总数除以二。`],
    [t`\(P(\bar X>0)=\frac{15}{16}\), which is greater than \(P(X>0)=\frac{3}{4}\) for one pair.`, t`用补集：两对共四个孩子全不是女孩的概率 \(\frac{1}{16}\)，一对时是 \(\frac{1}{4}\)。`],
    [t`\(E(\bar X)=1\).`, t`每对的期望女孩数等于 \(2(0.5)=1\)，两对取平均后期望不变。`],
    [t`\(\operatorname{sd}(\bar X)=\sqrt{\frac{2(0.5)(0.5)}{2}}=0.5\).`, t`每一对的计数方差为 \(0.5\)，取两对独立均值的方差为 \(0.25\)。`],
  ]);

  add(24, [26], [
    [t`\(P(Y=2)=\binom52(0.62)^2(0.38)^3\approx0.2109\).`, t`独立随机抽样下 \(Y\) 是五次试验的成功总数，选两人有贷款。`],
    [t`\(E(Y)=5(0.62)=3.1\).`, t`二项计数的均值为 \(np\)，均值可以是小数。`],
    [t`It depends. If the underrepresented seniors have a different loan rate, the unweighted sample proportion will generally be biased.`, t`入样概率不同会改变样本构成。高年级的贷款率与其他人相同才能让这个特定差异不造成偏差。`],
  ]);

  add(25, [27], [
    [t`\(E(X_i)=p=0.05\).`, t`失业指示量取零或一，所以期望等于取一的概率。`],
    [t`\(E(\hat p)=0.05\).`, t`样本比例是同均值 Bernoulli 指示量的平均，因此对总体比例无偏。`],
    [t`\(\operatorname{sd}(X_i)=\sqrt{0.05(0.95)}\approx0.2179\).`, t`这是个体尺度，方差为 \(p(1-p)\)。`],
    [t`\(\operatorname{sd}(\hat p)=\sqrt{\frac{0.05(0.95)}{500}}\approx0.009747\).`, t`对 \(500\) 个独立指示量取平均，标准差缩小 \(\sqrt{500}\) 倍。`],
    [t`\(P(\hat p>0.06)\approx1-\Phi(1.026)\approx0.1525\).`, t`按课程的正态近似，以 \(0.05\) 为中心、\(0.009747\) 为标准差，把门槛转换后取右尾。`],
    [t`\(P(0.045<\hat p<0.055)\approx\Phi(0.513)-\Phi(-0.513)\approx0.392\).`, t`两端分别距中心约 \(0.513\) 个标准差。把 \(z\) 舍入至两位后查表约为 \(0.390\)。`],
  ]);

  add(26, [28], [
    [t`Under the course's normal approximation, \(P(0.38<\hat p<0.42)\approx0.803\).`, t`\(\mathrm{SE}=\sqrt{\frac{0.4(0.6)}{1000}}\approx0.01549\)，两个 \(z\) 界是 \(\pm1.291\)，查表相减。`],
  ]);

  add(27, [28], [
    [t`\(P(X<6)=\Phi\!\left(\frac{6-6.5}{1.2}\right)\approx0.3385\).`, t`单个学生的标准化分母是总体标准差 \(1.2\) 小时。`],
    [t`\(P(\bar X>6.8)=1-\Phi\!\left(\frac{6.8-6.5}{\frac{1.2}{\sqrt{50}}}\right)\approx0.03855\).`, t`同样中心为 \(6.5\)，但 \(50\) 人均值的标准差约为 \(0.1697\)，取右尾。`],
  ]);

  add(28, [28], [
    [t`\(P(X>80)=1-\Phi\!\left(\frac{80-60}{16}\right)\approx0.10565\).`, t`个体超过门槛时使用 \(\sigma=16\)。`],
    [t`\(P(\bar X>65)=1-\Phi\!\left(\frac{65-60}{1.6}\right)\approx0.000889\).`, t`均值的标准差是 \(\frac{16}{\sqrt{100}}=1.6\)，门槛距中心 \(3.125\) 个标准差。`],
  ]);

  add(29, [29], [
    [t`\(P(X_{10}>70)=1-\Phi(-0.25)\approx0.5987\).`, t`第十个学生仍是一个个体。用 \(\sigma=8\) 标准化，\(z=\frac{70-72}{8}=-0.25\)。`],
    [t`\(P(\bar X>70)=1-\Phi(-2.5)\approx0.99379\).`, t`一百个学生均值更集中，标准差 \(\frac{8}{\sqrt{100}}=0.8\)。门槛低于均值，因此右尾很大。`],
  ]);

  add(30, [29, 30], [
    [t`(c) \(P(X_{20}>32)=1-\Phi(0.25)\approx0.4013\).`, t`下标表示某一个人，用总体标准差 \(8\)。`],
    [t`(c) \(\operatorname{sd}(\bar X)=\frac{8}{\sqrt{70}}\approx0.9562\).`, t`样本均值的标准差约为 \(0.96\)，不是个体的 \(8\)。`],
    [t`(a) \(P(\bar X>32)=1-\Phi\!\left(\frac{2}{\frac{8}{\sqrt{70}}}\right)\approx0.01823\).`, t`现在问的是均值，标准化后 \(z\approx2.09\)，取右尾。`],
  ]);

  add(31, [30], [
    [t`(b) \(E(\bar X)=500\).`, t`只要每个观测的期望是 \(500\)，平均值的期望也为 \(500\)。`],
    [t`(c) \(\operatorname{sd}(\bar X)=\frac{60}{\sqrt{100}}=6\).`, t`独立观测的平均值方差除以 \(n\)，标准差除以 \(\sqrt n\)。`],
    [t`(b) About \(0.156\) using the two-decimal \(Z\) table, or \(0.1545\) without rounding the \(z\)-scores.`, t`标准化后求 \(\Phi\!\left(-\frac{5}{6}\right)-\Phi\!\left(-\frac{10}{6}\right)\)，表格中的两个界点约为 \(-0.83\) 与 \(-1.67\)。`],
  ]);

  add(32, [31], [
    [t`(a) Under the intended CLT approximation, the right-tail probability decreases.`, t`固定 \(c>0\) 时，正态近似的上尾是 \(1-\Phi\!\left(\frac{c\sqrt{n}}{\sigma}\right)\)。增加 \(n\) 让界点向右移，因此近似尾概率变小。`],
  ], t`这是课程使用的正态近似结论。任意总体下的有限样本精确尾概率不保证逐步单调。 This is a normal-approximation argument.`);

  add(33, [31], [
    [t`(d) With this very large random sample, the standard normal is the intended approximation under usual CLT conditions.`, t`总体不必精确正态。在常规有限方差条件下，标准化均值近似正态。若总体标准差未知，代样本标准差，大自由度下 \(t\) 与 \(Z\) 接近。`],
  ]);

  add(34, [31, 32], [
    [t`The population mean weekly hours worked by the female Booth MBA graduates of interest.`, t`参数 \(\mu\) 是所研究女性 MBA 毕业生总体的平均每周工作时长。`],
    [t`The sample mean \(\bar X=\frac1{629}\sum_{i=1}^{629}X_i\).`, t`估计量是在观测样本后求平均的规则，换一个样本可能得到不同结果。`],
    [t`\(55.75\) hours per week.`, t`这是把规则应用到本次样本所得的实际数值。`],
  ]);

  add(35, [32], [
    [t`The sampling distribution is approximately normal, with mean \(\$36{,}000\) and standard deviation \(\frac{\$17{,}000}{\sqrt{125}}\approx\$1{,}521\).`, t`总体家庭收入右偏。足够大的随机样本下，均值的抽样分布可按中心极限定理近似正态，均值中心不随样本规模改变。`],
  ]);

  add(36, [32], [
    [t`(b) For independent sampling with \(n>1\) and \(\sigma>0\), \(\operatorname{sd}(\bar X)=\frac{\sigma}{\sqrt{n}}<\sigma\).`, t`抽样均值在重复抽样中较集中，不保证某一次得到的均值一定比个体更接近总体均值。`],
  ]);

  add(37, [32, 33], [
    [t`\(\tilde X\) is unbiased because \(E(\tilde X)=\frac23\mu+\frac13\mu=\mu\).`, t`对线性组合取期望，权重加起来为 \(1\)。验证无偏不需要使用独立性。`],
    [t`\(\operatorname{Var}(\tilde X)=\left(\frac{2}{3}\right)^2\sigma^2+\left(\frac{1}{3}\right)^2\sigma^2=\frac{5\sigma^2}{9}\).`, t`两个独立样本项的协方差为零。系数从方差中提出时要平方。`],
    [t`(b) \(\tilde X\) is less efficient for \(\sigma^2>0\) because \(\frac{5\sigma^2}{9}>\frac{\sigma^2}{2}=\operatorname{Var}(\bar X)\).`, t`两者都无偏。方差较小的等权均值在这里更有效率。`],
  ]);

  add(38, [34], [
    [t`Smaller, by a factor \(\frac{1}{\sqrt{1000}}\) under independent random sampling.`, t`个体贫困状态为 Bernoulli，样本比例是 \(1000\) 个指示量的平均。`],
    [t`\(P(0.11<\hat p<0.13)\approx0.6695\) using the normal approximation.`, t`已知 \(p=0.12\) 时，\(\operatorname{sd}(\hat p)=\sqrt{\frac{0.12(0.88)}{1000}}\approx0.01028\)，两个标准化界点约为 \(\pm0.973\)。`],
    [t`\(\operatorname{SE}(\hat p)=\sqrt{\frac{0.125(0.875)}{1000}}\approx0.01046\).`, t`未知真实比例时，在标准误中用本次样本比例 \(0.125\) 代入。`],
    [t`\(0.125\pm2.581(0.01046)\approx[0.0980,0.1520]\).`, t`按课程比例区间公式，用 \(t_{999,0.005}\approx2.581\)，上下限约 \(9.8\%\) 与 \(15.2\%\)。`],
  ]);

  add(39, [34], [
    [t`The \(90\%\) confidence interval is \(23.6\pm1.660\left(\frac{7}{\sqrt{100}}\right)=[22.438,24.762]\) hours per week.`, t`总体标准差未知，用 \(\frac{s}{\sqrt{n}}=0.7\)，\(99\) 自由度的两尾临界值约 \(1.660\)。`],
  ]);

  add(40, [35], [
    [t`The key's multiple-choice answer is (c), \(1{,}067\). The exact minimum that attains the stated margin is \(1{,}068\).`, t`规划值 \(p=0.5\)，要求 \(1.96\sqrt{\frac{0.25}{n}}\le0.03\)。解得 \(n\ge1067.111\ldots\)，样本数须向上取整。`],
  ], t`题目未列 \(1{,}068\)，键选择最接近的 (c)。若严格要求误差界不超过 \(0.03\)，应写 \(\lceil1067.111\ldots\rceil=1068\)。 The listed choice rounds the threshold rather than taking its ceiling.`);

  add(41, [35], [
    [t`\(0.24\pm1.972\sqrt{\frac{0.24(0.76)}{200}}\approx[0.1804,0.2996]\).`, t`样本比例约 \(24\%\)。课程用 \(t_{199,0.025}\)，计算双侧区间约 \(18.0\%\) 至 \(30.0\%\)。`],
    [t`A minimum of \(1{,}774\) at the fixed critical value. The key reports the computed threshold rounded to \(1{,}773\).`, t`保留 \(t_{199,0.025}\) 和 \(\hat p=0.24\)，解 \(n\ge\frac{t^2(0.24)(0.76)}{0.02^2}\approx1773.2\)，向上取整。`],
  ], t`41.2 固定自由度时，题意若要求达到给定半宽，就用整数上界 \(1774\)。 With the degrees of freedom fixed, round the calculated threshold up.`);

  add(42, [35, 36], [
    [t`\(\sqrt{\frac{0.2(0.8)}{200}}\approx0.02828\).`, t`按真实比例计算样本比例的标准差。`],
    [t`\(\sqrt{\frac{0.5(0.5)}{200}}\approx0.03536\).`, t`\(p=0.5\) 时 \(p(1-p)\) 最大，所以固定样本量时标准差最大。`],
    [t`\(\sqrt{\frac{0.8(0.2)}{200}}\approx0.02828\).`, t`换成 \(1-p\) 时乘积相同，标准差不变。`],
    [t`(b) The required sample size is largest for a moderate \(p\), peaking at \(p=0.5\).`, t`给定目标误差界时，所需样本量随 \(p(1-p)\) 增大；对未知 \(p\) 作保守规划可取 \(0.5\)。`],
  ]);

  add(43, [36], [
    [t`\(H_0:\mu=1500\), \(H_a:\mu\ne1500\). \(t=\frac{1520.695-1500}{\frac{1532.912}{\sqrt{15454}}}=1.678\). Since \(|t|<2.576\), fail to reject at \(1\%\).`, t`均值的标准误约为 \(12.33\)。样本自由度 \(15453\) 很大，双侧 \(1\%\) 临界值可用 \(2.576\) 近似。`],
    [t`Yes, approximately. A \(Z\) table gives \(p\approx2[1-\Phi(1.678)]\approx0.0933\).`, t`大自由度时 \(t\) 分布接近标准正态，可查 \(Z\) 表估算双尾。若只查稀疏的 \(t\) 表，则通常只能给范围。`],
  ]);

  add(44, [37], [
    [t`\(z=\frac{0.65-0.70}{\sqrt{\frac{0.70(0.30)}{200}}}\approx-1.543\). For the two-sided alternative, draw the standard normal curve and shade \(z\le-1.543\) and \(z\ge1.543\). The combined area is \(p\approx0.123\).`, t`比例检验分母按 \(H_0\) 代入 \(p_0=0.70\)。横轴标三个点 \(-1.543,0,1.543\)，从两个阈值往外涂色。各尾约 \(0.0614\)，键用两位表约得 \(0.124\)。`],
  ], t`题面未明说备择方向，教师键按双侧处理。 The key assumes a two-sided alternative.`);

  add(45, [37], [
    [t`\(H_0:\mu=1.5\), \(H_a:\mu\ne1.5\).`, t`行业总体平均加价率有无变化是双侧问题。`],
    [t`\(t=\frac{1.6-1.5}{\frac{0.5}{\sqrt{72}}}\approx1.697\).`, t`样本标准差为 \(0.5\)，以 \(\sqrt{72}\) 调整到均值的标准误。`],
    [t`Fail to reject. At \(\alpha=0.01\), the two-sided critical magnitude is \(t_{71,0.005}\approx2.647\), greater than \(|1.697|\).`, t`两尾各留 \(0.005\)。只有统计量落在约 \(\pm2.65\) 之外才拒绝，数据不足以说明均值变化。`],
  ]);

  add(46, [38], [
    [t`\(H_0:\mu=30\) hours and \(H_a:\mu\ne30\) hours.`, t`问题问改革后是否「发生变化」，不预设方向，须写双侧备择。`],
    [t`\(\operatorname{SE}(\bar X)=\frac{10.2}{\sqrt{120}}\approx0.9311\) hours.`, t`用样本标准差除以 \(\sqrt n\)。`],
    [t`\(t=\frac{32-30}{0.9311}\approx2.148\).`, t`用样本均值与历史数值之差除以该标准误。`],
    [t`The exact \(t_{119,0.005}\) cutoff is approximately \(2.618\) in magnitude. The key's table uses \(2.626\).`, t`双侧显著水平 \(1\%\) 对应每尾 \(0.005\)。教师键取 \(100\) 自由度表格行，略保守。`],
    [t`Fail to reject \(H_0\) at \(1\%\). \(|2.148|\) is below either cutoff.`, t`样本均值更大，但在给定显著水平证据不足以断言平均工时变化。`],
  ]);

  add(47, [38, 39], [
    [t`\(p\) is the December \(2024\) U.S. adult employment–population ratio.`, t`参数是当期总体就业比例，\(0.600\) 则是当期抽样估计。`],
    [t`\(H_0:p=0.610\) versus \(H_a:p\ne0.610\), following the key's comparison with the pre-COVID level.`, t`按教师键问的是当期比例是否与历史值有差异，采用双侧。若题目明说只检验「仍低于」才用左侧。`],
    [t`\(z=\frac{0.600-0.610}{\sqrt{\frac{0.610(0.390)}{60000}}}\approx-5.022\).`, t`比例 \(z\) 检验的标准误用零假设比例 \(0.610\)，而非观测比例 \(0.600\)。`],
    [t`The two-sided \(1\%\) critical values are approximately \(-2.576\) and \(2.576\).`, t`显著水平 \(0.01\) 平分到两尾，各 \(0.005\)。`],
    [t`Reject \(H_0\) because \(|-5.022|>2.576\). The sample supports a difference, with the estimated December rate lower.`, t`统计量在左侧拒绝域内，表明就业比例与历史基准有统计差异，估计方向更低。`],
  ]);

  add(48, [39], [
    [t`(c) Collect a larger sample, holding the population variance fixed.`, t`置信度提高会增大临界乘数。要保持误差界不变，需要更小的标准误，通常由更大的样本得到。`],
  ]);

  add(49, [39], [
    [t`(d) You might or might not reject when using all \(1{,}000\) observations.`, t`增加观测会改变标准误，也可能改变样本比例本身。新的统计量和拒绝决定必须重算。`],
  ]);

  add(50, [40], [
    [t`(d) It is the probability, assuming \(H_0\), of observing a test statistic at least as extreme as the one obtained in the direction specified by \(H_a\).`, t`\(p\) 值以零假设为真为条件，并按备择决定哪一侧或两侧算极端。它不是零假设为真的概率。`],
  ]);

  add(51, [40], [
    [t`(d) Under \(H_0\), evidence at least this extreme falls in a rejection tail with probability at most the chosen \(\alpha\).`, t`拒绝说明数据相对于 \(H_0\) 足够异常。显著性水平承诺的是这套检验在零假设下的误拒率，不是本次假设为真的概率。`],
  ]);

  add(52, [40], [
    [t`(b) The same test would also fail to reject at \(\alpha=0.01\).`, t`已经未达到 \(0.05\) 的拒绝标准，改用更严格的 \(0.01\) 标准也不会拒绝。`],
  ]);

  add(53, [41], [
    [t`(c) The supplied \(t\) table lists critical values, so it does not directly give an arbitrary left-tail probability.`, t`确定自由度后可由相邻临界值夹出概率区间。若算普通表格未列出的精确累积概率，则需要更完整的表或软件。`],
  ]);

  add(54, [41], [
    [t`(a) Under the intended comparison with the scale held fixed, the \(90\%\) interval becomes narrower as \(n\) increases.`, t`误差界为 \(t_{n-1,0.05}\frac{s}{\sqrt{n}}\)。给定 \(s\) 时两因素随 \(n\) 增加而变小。实际新样本的 \(s\) 也可能改变。`],
  ]);

  add(55, [41], [
    [t`(a) \(\mu_0\) lies inside the matching \(95\%\) confidence interval.`, t`针对同一数据和标准误，双侧 \(5\%\) 检验未拒绝的所有假设值组成匹配的 \(95\%\) 区间。`],
  ], t`对应关系要求用同样的双侧方法和同一个边界规则。 The equivalence is for the corresponding two-sided test.`);

  add(56, [42], [
    [t`(c) acsnc <- mutate(acsnc, fulltime = if_else(uhrswork >= 35, 1, 0)).`, t`将数据框传给 mutate。达到每周 \(35\) 小时记为一，否则记为零。`],
  ]);

  return answers;
})();
