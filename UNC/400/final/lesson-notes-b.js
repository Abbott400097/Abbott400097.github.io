(function () {
  'use strict';

  const t = String.raw;
  const symbol = (tex, zh, en, unit) => ({ tex, zh, en, unit });
  const note = (pages, annotatedPages, terms, symbols, prompt, answer, meaning, sourceNote) => ({
    pages, annotatedPages: annotatedPages ?? pages, terms, symbols, exam: { prompt, answer, meaning }, ...(sourceNote ? { sourceNote } : {})
  });
  const n = symbol('n', '样本中的观测数', 'sample size', '个观测，计数 / observations');
  const mu = symbol(t`\mu`, '固定的总体均值', 'population mean', '与个体观测同单位 / original outcome units');
  const xbar = symbol(t`\bar X,\ \bar x`, '抽样前的均值估计量；已获得样本的均值', 'sample mean as an estimator; observed sample mean', '与个体观测同单位 / original outcome units');
  const sigma = symbol(t`\sigma,\ s`, '个体总体标准差；个体样本标准差', 'population standard deviation; sample standard deviation', '与个体观测同单位 / original outcome units');
  const pHat = symbol(t`p,\ \hat p`, '固定总体比例；样本比例', 'population proportion; sample proportion', '无量纲，乘一百写百分数 / dimensionless');
  const error = symbol(t`u_i,\ \hat u_i`, '总体模型误差；样本残差', 'population error; sample residual', '与因变量相同 / outcome units');
  const coefficient = symbol(t`\beta_j,\ \hat\beta_j`, '总体回归系数；样本估计系数', 'population regression coefficient; estimated coefficient', '因变量单位每一个解释项单位 / outcome units per regressor unit');
  const df = symbol(t`\nu`, '参考分布的自由度', 'degrees of freedom', '计数 / count');
  const alpha = symbol(t`\alpha`, '显著性水平；双侧区间总漏盖概率', 'significance level; total noncoverage probability', '无量纲概率 / probability');
  const nullAlternative = symbol(t`H_0,\ H_a`, '原假设；备择假设', 'null hypothesis; alternative hypothesis', '参数陈述 / statements about parameters');
  const se = symbol(t`\operatorname{SE}(\hat\theta)`, '估计量抽样标准差的样本估计', 'estimated standard deviation of the sampling distribution', '与估计目标同单位 / estimator units');

  window.LessonNotesB = {
    '06': {
      pages: 27,
      gaps: [
        '课件的教育代际传递、资产市场因子、收入、出生顺序和医保例题使用原数据。本站用原创数值覆盖其判读方法，具体表格和数值仍在相应课件页。',
        '课件第 14 页是带权 R 输出。本站讲解如何读表与指定权重，未逐列演练加权最小二乘或 F 统计量。'
      ],
      sections: {
        'prediction-and-residual': note([[3, 8]], [[3, 9]], [['因变量','dependent variable'],['解释变量','explanatory variable'],['拟合值','fitted value'],['残差','residual']],
          [symbol(t`y_i,\ \hat y_i`,'实际观测结果；用拟合方程得出的预测值','observed outcome; fitted outcome','因变量原单位，例如年 / outcome units, e.g. years'),symbol(t`x_i`,'第 i 个观测的解释变量','regressor for observation i','解释变量原单位 / regressor units'),error],
          'Calculate the fitted value and the residual for an observation with x equal to 4 and y equal to 13 when the fitted line has intercept 3 and slope 2.',
          'The fitted value is 11. The residual equals observed minus fitted, so it is 2 outcome units.',
          'Calculate the residual 要先代入解释变量，再用实际观测减预测值。'),
        'least-squares-objective': note([[11, 12]], null, [['普通最小二乘','ordinary least squares (OLS)'],['残差平方和','residual sum of squares'],['中心化','centering'],['正规方程','normal equations']],
          [coefficient,symbol(t`\sum_i\hat u_i^2`,'所有纵向残差的平方和；OLS 的目标','sum of squared residuals; the OLS objective','因变量单位的平方 / squared outcome units'),symbol(t`(\bar x,\bar y)`,'横纵坐标的样本中心','sample centroid','分别用横纵轴单位 / separate x and y units')],
          'What criterion defines the ordinary least squares line? Where must the fitted line pass when an intercept is included?',
          'It minimizes the sum of squared vertical residuals and passes through the point whose coordinates are the sample means of x and y.',
          'Minimizes 说出要最小化的对象。With an intercept 是直线通过样本中心及残差总和为零的前提。'),
        'slope-correlation-units': note([[7, 10], [12, 12], [17, 18]], [[8, 10], [12, 12], [17, 18]], [['斜率系数','slope coefficient'],['样本相关系数','sample correlation coefficient'],['单位变换','rescaling units'],['超出范围预测','extrapolation']],
          [symbol(t`\hat\beta_{Y\mid X}`,'用 X 预测 Y 的样本斜率','slope of Y on X','Y 单位每 X 单位 / Y units per X unit'),symbol(t`r_{XY}`,'两列数据的样本相关系数','sample correlation coefficient','无量纲 / dimensionless'),symbol(t`s_X,\ s_Y`,'两列数据的样本标准差','sample standard deviations','分别用原始单位 / respective original units')],
          'If you regress X on Y instead of Y on X, what can you infer about the sign of the slope from the original fitted slope?',
          'In the same simple-regression sample, the slopes have the same sign. The original slope alone does not determine the reverse slope magnitude.',
          'Regress X on Y 表示 X 是因变量。两式用同一个相关系数，但标准差比互换。', '反向回归由本章第 12 页公式推出，期末原练习第 14 题直接考查。'),
        'fit-and-variation': note([[13, 13], [15, 16]], null, [['总平方和','total sum of squares'],['解释平方和','explained sum of squares'],['残差平方和','residual sum of squares'],['决定系数','coefficient of determination']],
          [symbol(t`\mathrm{SST},\ \mathrm{SSE},\ \mathrm{SSR}`,'依次为总平方和、解释平方和、残差平方和','total, explained, and residual sums of squares','因变量单位的平方 / squared outcome units'),symbol(t`R^2`,'样本内解释的离均变异比例','share of in-sample variation explained','无量纲比例 / dimensionless proportion')],
          'The total sum of squares is 80 and the residual sum of squares is 20. What fraction of the sample variation does the fitted model explain?',
          'The model explains three quarters of the sample variation. R-squared is 0.75.',
          '按课程约定，residual sum of squares 是 SSR。用只预测均值的总平方和作分母。'),
        'binary-units-and-r': note([[14, 14], [19, 21]], null, [['指示变量','indicator variable'],['参照组','reference group'],['百分点','percentage point'],['系数表中的估计值','coefficient estimate']],
          [symbol(t`D`,'取零或一的组别变量','binary group indicator','零或一，无量纲 / zero or one'),symbol(t`\bar y_1-\bar y_0`,'取一组相对取零组的样本均值差','difference in sample means','因变量单位；指标结果乘一百为百分点 / outcome units'),se],
          'In a simple regression of an employment indicator on a college indicator, the slope is 0.08. Interpret the estimate.',
          'In the sample, the employment rate for the college group is 8 percentage points higher than for the group without college.',
          '解释百分点差时先认出因变量也是指标。R 表中的 Estimate 是样本点估计，Std. Error 是系数精度。'),
        'selection-vs-randomization': note([[22, 27]], null, [['选择偏差','selection bias'],['随机抽样','random sampling'],['随机分配','random assignment'],['因果效应','causal effect']],
          [symbol(t`D`,'处理状态或实验获资格的指示变量','treatment or eligibility indicator','无量纲 / dimensionless'),symbol(t`\hat\beta_1`,'组间观测结果的估计差','estimated difference between groups','因变量单位 / outcome units'),symbol(t`\operatorname{Cov}(D,u)`,'处理状态与未观察模型因素的协方差','covariance between assignment and model error','因变量单位 × 指示变量尺度 / outcome units')],
          'Does randomly sampling people establish that a treatment they chose caused a difference in mean outcomes? Explain.',
          'No. Sampling governs how people enter the data. Self-selection into treatment can leave systematic differences between treatment groups.',
          '题目问因果，要查处理是怎样分给人的。抽样的随机性主要关乎代表性。')
      }
    },
    '07': {
      pages: 41,
      gaps: [
        '第 41 页把回归用于预测、描述和因果估计。本站解释三者的条件，未展开该页列举的双重差分、工具变量和断点回归，这些方法在原页也只列名称。',
        '涉及教育、工资、创新、族裔收入和婴儿出生体重的原始数据案例在课件保留。本站用原创例题练习同一比较和解释方法。'
      ],
      sections: {
        'hold-others-fixed': note([[3, 7]], [[3, 8]], [['多元线性回归','multiple linear regression'],['其他变量保持不变','holding other regressors fixed'],['调整后的比较','adjusted comparison'],['拟合值','fitted value']],
          [symbol(t`x_j`,'当前讨论的第 j 个解释项','regressor of interest','解释项单位，例如年 / regressor units'),coefficient,error],
          'Interpret the education slope in a regression of annual earnings on education and experience.',
          'Holding experience fixed, one additional year of education is associated with a change in predicted annual earnings equal to the education slope.',
          '先写固定 experience，再说明教育每多一年时预测工资变多少。'),
        'category-baseline': note([[20, 24]], null, [['分类变量','categorical variable'],['省略类别','omitted category'],['基准组','baseline group'],['不同组截距','group-specific intercept']],
          [symbol(t`D_j`,'是否属于类别 j','indicator for category j','无量纲 / dimensionless'),symbol(t`K`,'互斥且穷尽的类别个数','number of mutually exclusive, exhaustive categories','类别计数 / categories'),coefficient],
          'How do you compare predicted outcomes for two nonbaseline categories when their indicator coefficients are 5 and 2?',
          'With the other regressors held fixed, subtract their coefficients. The first category has a predicted outcome 3 outcome units higher.',
          '带截距时为 K 类留 K−1 个指示项。两个非基准类别相减时，共同基准和控制项抵消。'),
        'logs-four-forms': note([[8, 14]], [[9, 14]], [['自然对数','natural logarithm'],['弹性','elasticity'],['比例变化','proportional change'],['百分比变化','percentage change']],
          [symbol(t`\ln x,\ \ln y`,'正值解释变量和因变量的自然对数','natural logs of a positive regressor and outcome','对数单位 / log units'),symbol(t`b`,'对数模型中选定的估计斜率','estimated slope in the chosen log specification','随模型而定，双对数模型斜率无量纲 / specification-dependent'),symbol(t`\Delta\ln y`,'两个拟合对数结果的差','difference in fitted log outcomes','对数点，指数化得到比值 / log points')],
          'What does a coefficient of 0.60 mean when both output and investment enter in natural logs?',
          'A 1 percent increase in investment is associated with approximately a 0.60 percent increase in fitted output, holding other regressors fixed.',
          '先看方程两侧是否取 ln，再判断变化的单位。大幅变化用两个情景的对数差还原比值。'),
        'quadratic-marginal': note([[15, 19]], null, [['二次项','quadratic term'],['边际效应','marginal effect'],['转折点','turning point'],['样本观测范围','observed range']],
          [symbol(t`\frac{\partial\hat y}{\partial x}`,'当前 x 处拟合曲线的局部斜率','derivative of the fitted curve at the current x','Y 单位每 X 单位 / outcome units per x unit'),symbol(t`x^{\star}`,'局部斜率等于零处的 x','turning point expressed as x','X 原单位 / x units'),symbol(t`b_2`,'平方项的估计系数','coefficient on the quadratic term','Y 单位每 X 单位平方 / outcome units per squared x unit')],
          'A fitted quadratic has a negative quadratic coefficient and peaks beyond the largest observed value of x. What does the fitted curve do within the observed range?',
          'Within the observed range it rises but flattens, because all observed values lie to the left of the peak.',
          '先找顶点与样本范围之相对位置。仅凭二次项系数的正负无法判断样本内先升还是先降。'),
        'interactions-difference': note([[25, 30]], null, [['交互项','interaction term'],['主效应','main effect'],['组内斜率','within-group slope'],['斜率之差','difference in slopes']],
          [symbol(t`D,\ Dx`,'组指示项；指示项乘解释变量','group indicator; interaction of indicator with x','D 无量纲，Dx 与 x 同单位 / Dx has x units'),symbol(t`b_3`,'交互项的样本系数，等于组间斜率差','estimated interaction coefficient; difference in slopes','因变量单位每 x 单位 / outcome units per x unit'),symbol(t`b_1+b_3x_0`,'固定 x 在 x₀ 的组间预测差','predicted group difference at x₀','因变量原单位 / outcome units')],
          'Which coefficient tests whether the slope on study time differs between two groups in a model containing group, study time, and their interaction?',
          'The interaction coefficient equals the difference in study-time slopes. The null hypothesis sets that coefficient equal to zero.',
          '先分别代入组指标为零和一，再比较斜率。完全相同的两条线还需要截距相同。'),
        'short-long-ovb': note([[31, 37]], [[31, 38]], [['短回归','short regression'],['长回归','long regression'],['辅助回归','auxiliary regression'],['遗漏变量偏差','omitted variable bias']],
          [symbol(t`b_1^{\mathrm{short}},\ b_1^{\mathrm{long}}`,'同一目标变量在两模型的样本斜率','target regressor coefficients in the short and long models','y 单位每 x₁ 单位 / y units per x₁ unit'),symbol(t`\hat\delta_1`,'把遗漏变量对目标变量做辅助回归得到的斜率','slope of the omitted variable on the target regressor','x₂ 单位每 x₁ 单位 / x₂ units per x₁ unit'),symbol(t`b_2^{\mathrm{long}}`,'长式中新增控制项的样本斜率','coefficient on the added control in the long model','y 单位每 x₂ 单位 / y units per x₂ unit')],
          'The added regressor has a positive coefficient in the long regression and a negative auxiliary slope. Is the short-regression coefficient larger or smaller?',
          'It is smaller. Short minus long equals the product of a positive long-regression coefficient and a negative auxiliary slope.',
          '先写 short minus long 的方向。辅助回归的左边是省掉的变量，三式用同一样本。'),
        'conditional-causal-control': note([[38, 41]], [[39, 41]], [['控制变量','control variable'],['条件近似随机分配','as-good-as-random assignment conditional on controls'],['混杂因素','confounder'],['同层比较','within-stratum comparison']],
          [symbol(t`D`,'当前想研究因果效应的处理','treatment whose effect is of interest','零或一，无量纲 / binary indicator'),symbol(t`Z`,'用于形成同层比较的观察控制变量','observed control used to form comparable strata','依具体控制变量 / depends on the control'),coefficient],
          'What additional assumption supports a causal interpretation of the treatment coefficient after controlling for prior test scores?',
          'Conditional on the prior scores, treatment must be as good as randomly assigned, and the comparison needs treated and untreated units at comparable scores.',
          '写清“在控制变量给定之后”的处理分配条件。仅增加控制项不保证因果解释。', '原版第 41 页的回归用途总结在批注版没有独立对应页。')
      }
    },
    '08': {
      pages: 29,
      gaps: [
        '原版第 12 页给出 Stata 重复抽样程序。本站按同样步骤做可操控模拟，未把 Stata 的命令语法当作本章学习目标。',
        '本站补充两项观测正相关的反例与单位换算，以解释原课件独立样本推导所用的条件。'
      ],
      sections: {
        'what-random': note([[2, 7]], [[2, 8]], [['总体参数','population parameter'],['估计量','estimator'],['估计值','estimate'],['抽样分布','sampling distribution'],['独立同分布','independent and identically distributed (i.i.d.)']],
          [mu,symbol(t`X_i,\ x_i`,'抽样位置对应的随机变量；抽中的具体数值','random observation; realized observation','个体原单位 / original observation units'),xbar,n],
          'Distinguish the estimator from the estimate when a random sample of 100 households produces a mean monthly bill of 80 dollars.',
          'The estimator is the rule that computes the sample mean. The estimate for this sample is 80 dollars.',
          '读题先确定总体对象和观测单位。Across repeated samples 指估计量在重复抽样中的变化。'),
        'average-cancels': note([[14, 17]], null, [['个体标准差','individual standard deviation'],['抽样标准差','sampling standard deviation'],['协方差','covariance'],['无偏','unbiased'],['效率','efficiency']],
          [symbol(t`D_i=X_i-\mu`,'第 i 个观测距总体中心的有符号偏差','centered deviation for observation i','与 X 相同，例如分钟 / observation units'),symbol(t`\sigma^2,\ \operatorname{Var}(\bar X)`,'个体方差；样本均值在重复抽样中的方差','individual variance; sampling variance of the mean','原单位的平方 / squared observation units'),symbol(t`\operatorname{sd}(\bar X)`,'样本均值的抽样标准差','sampling standard deviation of the sample mean','原单位，例如分钟 / original observation units'),n],
          'Explain why quadrupling the sample size halves the sampling standard deviation of the mean for independent observations.',
          'The variance of the average is the individual variance divided by the sample size. Taking the square root gives inverse square-root scaling, so a fourfold increase halves the standard deviation.',
          '写出中心化偏差的平方，交叉协方差在独立条件下为零。方差除以四，标准差才除以二。'),
        'proportion-discrete': note([[8, 13], [20, 21]], [[9, 13], [20, 21]], [['样本比例','sample proportion'],['成功次数','success count'],['伯努利变量','Bernoulli variable'],['二项分布','binomial distribution']],
          [pHat,symbol(t`K=\sum_iX_i`,'样本中的成功数','number of successes in the sample','计数 / count'),n],
          'If the true defect rate is 0.20, what is the distribution of the number of defects among 10 independent items?',
          'The defect count has a binomial distribution with sample size 10 and success probability 0.20. The sample defect proportion is the count divided by 10.',
          '找清题目问的是成功数还是样本比例。任选一个比例格点都要先换回整数成功数。'),
        'central-limit': note([[18, 21], [23, 27]], null, [['中心极限定理','central limit theorem'],['大样本近似','large-sample approximation'],['标准化','standardization'],['右偏','right-skewed']],
          [mu,sigma,xbar,symbol(t`Z_n`,'以均值的抽样标准差计量的平均值偏差','sample mean standardized by its sampling standard deviation','无量纲 / dimensionless')],
          'An individual outcome is right-skewed. Which distribution becomes approximately normal as the independent sample size grows?',
          'The standardized sample mean becomes approximately standard normal under the finite-variance assumptions. The population of individual outcomes remains right-skewed.',
          '题干的 individual outcome 与 sample mean 分别指个体和均值。求均值区间概率时，先用均值的抽样标准差进行标准化。'),
        'slope-uncertainty': note([[22, 22], [28, 29]], null, [['斜率估计的抽样分布','sampling distribution of the slope estimator'],['同方差','homoskedasticity'],['横坐标的离散程度','dispersion of the regressor'],['回归误差标准差','standard deviation of the regression error']],
          [coefficient,symbol(t`\sigma_u`,'给定解释变量时回归误差的标准差','conditional error standard deviation','因变量单位 / outcome units'),symbol(t`\sum_i(x_i-\bar x)^2`,'解释变量围绕样本均值的变异','centered sum of squares of the regressor','解释变量单位的平方 / squared regressor units')],
          'With the sample size and error variance fixed, how does greater spread in the regressor affect the precision of a simple regression slope?',
          'Greater regressor spread increases the centered sum of squares and reduces the slope estimator’s sampling standard deviation.',
          '分母来自横坐标跨度。更精确的样本关联仍需要设计依据才能变成因果判断。'),
        'sd-versus-se': note([[14, 15], [20, 20], [28, 29]], null, [['个体标准差','standard deviation of an individual observation'],['估计量的抽样标准差','sampling standard deviation of an estimator'],['标准误','standard error'],['代入估计','plug-in estimate']],
          [sigma,pHat,se],
          'A sample of 100 observations has a sample standard deviation of 20 dollars. What is the standard error of the mean?',
          'The standard error is 2 dollars. Divide the sample standard deviation by the square root of the sample size.',
          '样本标准差描述个体之间差异。标准误描述均值估计会随新样本变化多大。')
      }
    },
    '09': {
      pages: 20,
      gaps: [
        '原版第 9 页以失业率模拟展示覆盖。本站的可重复模拟以正态总体演示已知或未知标准差，并在比例公式中讲解原课件的近似方法。',
        '指数化拟合值和区间反演的英文新题为本站增补。原版主要使用生物测验、药物、基金和医保数据，原题数值见对应页。'
      ],
      sections: {
        'invert-pivot': note([[3, 6]], [[3, 7]], [['置信区间','confidence interval'],['已知总体标准差','known population standard deviation'],['临界值','critical value'],['误差限','margin of error']],
          [mu,xbar,sigma,symbol(t`z^\star`,'标准正态相应右尾的正临界值','positive normal critical value for the appropriate tail','无量纲 / dimensionless')],
          'Construct a two-sided 95 percent confidence interval for a normal population mean when the population standard deviation is known.',
          'Center the interval at the sample mean and add and subtract 1.96 times the population standard deviation divided by the square root of the sample size.',
          'Known population standard deviation 决定可使用正态临界值。Margin of error 是一侧半宽。'),
        'read-coverage': note([[5, 5], [8, 9]], [[6, 6], [9, 10]], [['置信水平','confidence level'],['覆盖率','coverage probability'],['重复抽样','repeated sampling'],['固定参数','fixed parameter']],
          [mu,symbol(t`1-\alpha`,'同一程序的标称长程覆盖概率','nominal long-run coverage probability','无量纲概率 / probability'),symbol(t`[L,U]`,'由样本产生的区间两端','lower and upper endpoints from the sample','参数单位 / parameter units')],
          'Give a frequentist interpretation of a 95 percent confidence level.',
          'Across repeated samples under the stated model, approximately 95 percent of intervals built by this procedure would contain the fixed population parameter.',
          '强调重复的是样本与区间，参数固定。区间也不是描述百分之九十五个体的分布范围。'),
        'estimated-scale': note([[10, 12]], null, [['t 分布','Student t distribution'],['自由度','degrees of freedom'],['厚尾','heavy tails'],['右尾概率','upper-tail probability']],
          [df,sigma,symbol(t`t^\star,\ z^\star`,'同一置信水平下的 t 与正态正临界值','positive t and standard normal critical values','无量纲 / dimensionless')],
          'Why is the t critical value larger than the normal value for a two-sided 95 percent interval with few degrees of freedom?',
          'Estimating the scale adds variability to the standardized statistic, giving the t distribution heavier tails. The same central probability therefore needs more distant cutoffs.',
          '先定 degrees of freedom，再按 right-tail 或 two-tail 表头找到同一个临界值。'),
        'three-templates': note([[11, 17]], null, [['均值区间','confidence interval for a mean'],['比例区间','confidence interval for a proportion'],['回归系数区间','confidence interval for a regression coefficient'],['残差自由度','residual degrees of freedom']],
          [pHat,coefficient,df,se],
          'Which standard error and reference distribution does this course use for a two-sided confidence interval for a population proportion?',
          'Use the plug-in standard error based on the sample proportion and the t critical value with n minus one degrees of freedom.',
          '读到 confidence interval 先复述在估哪个参数。本课比例区间用样本比例和 t，比例检验另有规则。'),
        'design-precision': note([[5, 7], [14, 15], [19, 20]], [[6, 8], [14, 15], [19, 20]], [['样本量规划','sample-size planning'],['允许的误差限','target margin of error'],['区间宽度','interval width'],['精度','precision']],
          [n,sigma,symbol(t`M`,'目标最大半宽','maximum allowed half-width','参数原单位或比例单位 / units of the parameter')],
          'Holding the confidence level and population standard deviation fixed, how much larger must the sample be to cut the margin of error in half?',
          'The sample size must be four times as large because margin of error is proportional to the reciprocal of the square root of the sample size.',
          '先把单位写成题目对应的原单位。反推最小样本量若不是整数，要向上取整。', '比例规划来自期末原练习第 40 题。课件对应页展示的是均值规划。'),
        'read-benchmarks': note([[13, 18]], null, [['给定基准','specified benchmark'],['区间下端','lower endpoint'],['区间上端','upper endpoint'],['与资料相容','compatible with the data']],
          [symbol(t`\theta_0`,'用于比较的参数基准值','benchmark value of the parameter','与目标参数同单位 / parameter units'),symbol(t`[L,U]`,'估计区间','estimated interval','与目标参数同单位 / parameter units'),se],
          'A two-sided 95 percent interval for a regression slope runs from 0.18 to 0.42. What does it say about a benchmark slope of zero?',
          'The entire interval lies above zero. With the matching two-sided test, reject the zero-slope benchmark at the 5 percent significance level.',
          '把基准画到数轴，区分基准在两端之内、整段高于基准与整段低于基准。')
      }
    },
    '10': {
      pages: 34,
      gaps: [
        '原版各自由度的查表和案例限于单个参数的均值、比例与回归检验。本站补充说明整条线重合属于联合约束，未教授课件明确不涵盖的 F 或卡方检验。',
        '课上的测验课程试点、失业率、投资组合和贫困率交互例题均用原数据。本站的英文模板与新题覆盖同一运算，原案例保留在对应页。'
      ],
      sections: {
        'reason-under-null': note([[2, 7]], [[2, 8]], [['原假设','null hypothesis'],['备择假设','alternative hypothesis'],['检验统计量','test statistic'],['未拒绝','fail to reject']],
          [nullAlternative,symbol(t`\theta_0`,'原假设给定的参数基准','hypothesized parameter value','与目标参数同单位 / parameter units'),symbol(t`t_{\mathrm{obs}},\ z_{\mathrm{obs}}`,'观测到的标准化偏离','observed standardized test statistic','无量纲 / dimensionless')],
          'State the null and alternative hypotheses for a test of whether the new mean delivery time differs from 50 minutes.',
          'The null sets the population mean delivery time equal to 50 minutes. The two-sided alternative says the population mean differs from 50 minutes.',
          'Differs from 直接给出双侧备择。假设写的是总体均值、比例或系数。'),
        'match-sampling-scale': note([[5, 7], [14, 22], [34, 34]], [[6, 8], [14, 22], [34, 34]], [['零假设下的尺度','sampling scale under the null'],['均值 t 检验','one-sample t test for a mean'],['比例 Z 检验','one-sample z test for a proportion'],['回归系数检验','test of a regression coefficient']],
          [symbol(t`p_0,\ \hat p`,'原假设比例；观察到的样本比例','null proportion; observed sample proportion','无量纲比例 / dimensionless'),coefficient,df,se],
          'When testing a null population proportion of 0.40, which proportion goes into the standard deviation in the denominator?',
          'Use the null proportion of 0.40. It determines the Bernoulli variance under the null hypothesis.',
          '先识别是否在检验给定比例，再决定分母。区间估计和零假设给定时所用的比例不同。'),
        'two-decision-methods': note([[8, 11], [33, 33]], [[9, 11], [33, 33]], [['临界值法','critical value method'],['拒绝域','rejection region'],['p 值','p-value'],['单侧检验','one-sided test'],['双侧检验','two-sided test']],
          [alpha,symbol(t`p_{\mathrm{val}}`,'在原假设下得到至少同样极端统计量的概率','probability under the null of a statistic at least as extreme','无量纲概率 / probability'),symbol(t`t^\star,\ z^\star`,'拒绝域边界的绝对标准化数值','critical t or z cutoff magnitude','无量纲 / dimensionless')],
          'A two-sided test produces a p-value of 0.032. State the decision at the 5 percent and 1 percent significance levels.',
          'Reject the null at the 5 percent level and fail to reject it at the 1 percent level.',
          '双侧的 extreme 包括两端。已有 p 值就与所选显著性水平逐个比较。'),
        'compare-fitted-lines': note([[17, 17], [20, 25]], null, [['交互系数','interaction coefficient'],['斜率相等','equality of slopes'],['预测线重合','coincident fitted lines'],['线性组合','linear combination']],
          [symbol(t`b_1,\ b_3`,'组别系数；组别与 x 的交互系数','group coefficient; group-by-x interaction coefficient','前者为 Y 单位，后者为 Y 每 X 单位 / outcome units; outcome units per x unit'),symbol(t`b_1+b_3x_0`,'固定 x 值时的拟合组差','fitted group difference at a fixed x','与因变量同单位 / outcome units'),se],
          'In a regression with a group indicator and its interaction with age, what null tests whether the age slopes are identical?',
          'Set the interaction coefficient equal to zero. Testing equality of the entire lines also requires an equal intercept.',
          '读题先定位是在同一个 x 比较高度，还是比较斜率变化速度。只问斜率时检验交互系数。'),
        'match-interval-and-practice': note([[12, 13], [25, 27]], null, [['统计显著','statistical significance'],['实际意义','practical significance'],['双侧检验与区间反演','two-sided test and interval inversion'],['效应大小','effect size']],
          [alpha,symbol(t`\theta_0`,'检验的基准效应','hypothesized effect','结果单位 / outcome units'),symbol(t`\hat\theta`,'对效应大小的估计','estimated effect size','结果单位 / outcome units'),se],
          'Does a precisely estimated effect of 0.3 points that is significant against zero necessarily meet a practical threshold of 2 points?',
          'No. Statistical significance against zero addresses evidence of a nonzero effect. Compare the estimated magnitude and interval with the 2-point practical threshold.',
          '先问检验相对于哪个零假设。读 practical significance 时核对效应大小是否达到题给门槛。'),
        'errors-and-power': note([[28, 32]], null, [['第一类错误','Type I error'],['第二类错误','Type II error'],['功效','statistical power'],['未拒绝范围','nonrejection region']],
          [alpha,symbol(t`\beta(p_1)`,'指定真实比例 p₁ 下的漏报概率','probability of a Type II error at a specified alternative','无量纲概率 / probability'),symbol(t`1-\beta(p_1)`,'指定真实比例下正确拒绝原假设的概率','power at the specified alternative','无量纲概率 / probability'),symbol(t`p_0,\ p_1`,'原假设基准；计算功效所指定的实际值','null proportion; specified alternative proportion','无量纲比例 / dimensionless')],
          'How do you compute the Type II error probability at a specified alternative proportion?',
          'First obtain the nonrejection boundaries using the null distribution. Then find the probability between those boundaries under the distribution at the specified alternative.',
          '先假定原假设确定界线，再切换到备择的中心和尺度，计算界线中间的面积。')
      }
    }
  };
})();
