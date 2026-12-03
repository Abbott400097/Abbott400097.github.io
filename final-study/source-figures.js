'use strict';

// Credits refer to the original Wikimedia Commons file pages.
window.StudyFigures = [
  {
    "chapter": "01",
    "section": "quartiles-boxplot",
    "file": "figures/boxplot.svg",
    "width": 700,
    "height": 760,
    "title": "箱线图的须线停在实际观测上",
    "alt": "箱线图旁列出二十个观测点，上侧虚线界线为 51，须线端点为 41，58 是离群点。",
    "caption": "从箱子两端读出 \\(Q_1=21\\)、\\(Q_3=33\\)，先算 \\(\\mathrm{IQR}=12\\)，再定位上界 \\(51\\)。找界线以内最大的观测 \\(41\\)，那才是上须线的终点。对照右侧的点，解释为什么 \\(58\\) 要单独标出。",
    "creator": "Derek Jansen, Grad Coach · CC BY 4.0",
    "url": "https://commons.wikimedia.org/wiki/File:Box_plot_with_interquartile_range_and_outliers.svg",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/"
  },
  {
    "chapter": "02",
    "section": "addition-overlap",
    "file": "figures/venn.svg",
    "width": 851,
    "height": 293,
    "title": "先定位维恩图里要计数的区域",
    "alt": "三幅双集合维恩图，分别通过阴影或颜色区分交集、并集和取反操作。",
    "caption": "先找两个圆的重叠处 \\(A\\cap B\\)，再指向任一圆内部的所有部分 \\(A\\cup B\\)。为什么把 \\(P(A)\\) 和 \\(P(B)\\) 直接相加会把重叠部分算两次？图中的面积只帮助识别区域，实际概率仍以题目给出的机会大小为准。",
    "creator": "Jnnnnn · 公共领域",
    "url": "https://commons.wikimedia.org/wiki/File:Venn.svg"
  },
  {
    "chapter": "03",
    "section": "binomial-count",
    "file": "figures/binomial-pmf.svg",
    "width": 434,
    "height": 289,
    "title": "比较试验次数、成功概率和成功数分布",
    "alt": "三个二项分布以不同颜色的点标出各整数成功数的概率，高度和峰值位置随试验次数与成功概率改变。",
    "caption": "先固定 \\(n=20\\)，比较 \\(p=0.5\\) 与 \\(p=0.7\\) 的两组标记。再固定 \\(p=0.5\\)，比较 \\(n=20\\) 与 \\(n=40\\)。用 \\(\\mathbb E[X]=np\\) 解释中心为什么分别在 \\(10\\)、\\(14\\) 和 \\(20\\) 一带。问「至少」时，要加总相应整数上的概率质量。",
    "creator": "Tayste · 公共领域",
    "url": "https://commons.wikimedia.org/wiki/File:Binomial_distribution_pmf.svg"
  },
  {
    "chapter": "04",
    "section": "normal-standardization",
    "file": "figures/normal-pdf.svg",
    "width": 720,
    "height": 460,
    "title": "相同中心可以有不同宽度",
    "alt": "四条正态密度曲线，其中三条中心相同但宽度不同，另一条中心在这些曲线的左侧。",
    "caption": "先从图例挑出 \\(\\mu=0\\) 的曲线，找峰最窄的一条，推断哪个 \\(\\sigma^2\\) 最小。再找均值偏左的曲线。密度高度会变，曲线下的总面积始终为 \\(1\\)，一段区间的概率由那段面积确定。",
    "creator": "Inductiveload · 公共领域",
    "url": "https://commons.wikimedia.org/wiki/File:Normal_Distribution_PDF.svg"
  },
  {
    "chapter": "04",
    "section": "cdf-and-quantiles",
    "file": "figures/normal-cdf.svg",
    "width": 600,
    "height": 210,
    "title": "累积分布的纵轴始终只增不减",
    "alt": "一条从接近零逐步上升，到右侧接近一的 S 形正态累积分布。",
    "caption": "在横轴从左向右选两个点 \\(a<b\\)，分别向上读出 \\(F(a)\\) 和 \\(F(b)\\)。后者包含前者左侧的全部概率，所以 \\(\\mathbb P(a<X\\le b)=F(b)-F(a)\\)。靠右的曲线较平，代表新增的小区间概率较少。",
    "creator": "Incnis Mrsi · 公共领域",
    "url": "https://commons.wikimedia.org/wiki/File:Normal_probability_distribution.svg"
  },
  {
    "chapter": "06",
    "section": "prediction-and-residual",
    "file": "figures/regression-residuals.png",
    "width": 960,
    "height": 960,
    "title": "同一组数据在原散点图和残差图上长什么样",
    "alt": "上图的散点围绕红色拟合线，竖线显示残差。下图保留横坐标，把纵坐标改成各点的残差。",
    "caption": "在上图选一个拟合线上方的点，沿竖线看出 \\(y_i-\\hat y_i>0\\)，再去下图找到同一横坐标。残差图中已经减去拟合的线性趋势。若残差还呈系统性弯曲，原模型可能遗漏非线性结构。",
    "creator": "Justinkunimune · CC0 1.0 · Wikimedia PNG 预览",
    "url": "https://commons.wikimedia.org/wiki/File:Linear_regression_residuals.svg",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  {
    "chapter": "08",
    "section": "central-limit",
    "file": "figures/empirical-clt.png",
    "width": 960,
    "height": 801,
    "title": "均匀总体也能产生近似钟形的样本均值",
    "alt": "六幅直方图。上面三幅是均匀总体中样本量分别为 30、100、250 的重复抽样均值，下面对应正态模型。",
    "caption": "上排每个小图都记录 \\(500\\) 个样本均值。沿上排比较 \\(n=30,100,250\\)，读出中心仍约为 \\(50\\)，而抽样分布逐渐缩窄。下排给正态模型的对照。每个柱子代表落在该范围的样本均值次数；均匀总体本身没有随样本量变化。",
    "creator": "Gerbem 和 Chen-Pan Liao · CC BY-SA 3.0 · Wikimedia PNG 预览",
    "url": "https://commons.wikimedia.org/wiki/File:Empirical_CLT.svg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    "chapter": "09",
    "section": "read-benchmarks",
    "file": "figures/confidence-baseline.png",
    "width": 960,
    "height": 583,
    "title": "跟基准比较时，检查区间是否跨线",
    "alt": "图中用效果 A 的高度作水平基准。两个红色估计的置信区间跨线，一个蓝色区间完全在基准之上，另一个完全在其下。",
    "caption": "把横线当作预先给定的基准。依次检查四条竖直的 \\(95\\%\\) 区间，判断哪些包含这条线，以及排除基准的两条区间各支持哪个方向。若基准本身也是从数据估计的，实际检验应构造差值的标准误。",
    "creator": "Leonhard Bamberg · CC BY-SA 4.0 · Wikimedia PNG 预览",
    "url": "https://commons.wikimedia.org/wiki/File:95%25_confidence_interval.svg",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  }
];
