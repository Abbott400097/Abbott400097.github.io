(() => {
  'use strict';

  window.CourseUnits ||= [];
  const t = String.raw;
  const sum = values => values.reduce((total, value) => total + value, 0);
  const mean = values => sum(values) / values.length;
  const fmt = (value, decimals = 2) => Number(value.toFixed(decimals));
  const percent = value => fmt(value * 100, 1);
  const axis = (x, y, xLabel, yLabel, details) => ({ x, y, xLabel, yLabel, ...details });

  function momentPair(x, y) {
    const mx = mean(x), my = mean(y);
    const dx = x.map(value => value - mx), dy = y.map(value => value - my);
    const dxx = sum(dx.map(value => value ** 2)), dyy = sum(dy.map(value => value ** 2));
    const dxy = sum(dx.map((value, i) => value * dy[i]));
    const slope = dxy / dxx;
    return { mx, my, dxy, dxx, dyy, slope, intercept: my - slope * mx, corr: dxy / Math.sqrt(dxx * dyy) };
  }

  const distributions = {
    symmetrical: { label: '近似对称', counts: [0, 1, 2, 4, 6, 4, 2, 1, 0, 0, 0, 0] },
    skewed: { label: '右偏', counts: [0, 3, 7, 5, 3, 2, 1, 1, 0, 1, 0, 1] },
    left: { label: '左偏', counts: [1, 0, 1, 0, 1, 1, 2, 3, 5, 7, 3, 0] },
    peaks: { label: '双峰', counts: [0, 2, 5, 2, 0, 1, 2, 5, 2, 0, 1, 0] },
    uniform: { label: '均匀', counts: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2] }
  };

  window.CourseUnits.push({
    id: '01',
    title: '数据从哪里来，数字在说什么',
    english: 'Summarizing data',
    intro: '同一天，两个街区的维修订单平均都能很快完成，其中一个街区却频繁出现超长等待。拿到原始数据后，我们要能指出差别在哪里，解释为什么一个统计量看不出来，并选择下一种图或数字。',
    goals: ['识别观测单位和权重，区分平均街区与平均订单。', '从位置、离散、形状三个角度读直方图和箱线图。', '用散点、协方差、相关和拟合线回答配对数据的问题。', '区分样本描述、总体估计与因果推断。'],
    sections: [
      {
        id: 'observation-histogram',
        title: '从一张订单表到直方图',
        hook: '若把每张维修订单画成一个点，重复的等待时间会堆在一起。我们可以把点分箱，看看哪一段最常出现。',
        paragraphs: [
          '数据中的一行可以是一笔订单、一家门店或一个县。每行记录的是观测单位，每列是变量。例如按订单记录等待分钟数与是否复工。转换成按站点汇总时，一行成为一个站点，样本数与“平均值”所描述的对象一起变化。看任何图先问横轴变量、单位和观测单位。',
          t`直方图（histogram）用相邻区间汇总连续或数值型数据。横轴分箱后，最直接的纵轴是每箱的条数。比较样本量不同的组时，可以画密度直方图，柱高等于该箱比例除以箱宽。因此柱面积 \(h_j\Delta_j\) 就是该箱占全部订单的比例。各组总面积都等于 \(1\)，柱更高仍有可能来自较少的观测。`,
          '峰数描述聚集位置。两种服务流程混在一起，有可能形成双峰。偏态描述长尾朝哪边，偶尔出现的极长等待常形成右偏。同一组数据调大箱宽时，邻近峰可能合并。比较时先看箱宽，再找峰和尾，再结合业务背景判断。',
          '极端值拖动算术平均数。在典型的右偏单峰分布中，均值常在中位数右侧。长尾与峰的位置可以分开判断，遇到形状复杂或多峰的数据时，均值和中位数的大小需要实际计算。'
        ],
        math: [{ label: '把频数变成密度', tex: 'h_j=\\frac{n_j}{n\\,\\Delta_j},\\qquad \\sum_j h_j\\Delta_j=1', meaning: t`\(n_j\) 是第 \(j\) 箱的条数，\(\Delta_j\) 是该箱的宽度。柱的面积是该箱占全部观测的比例。` }],
        figure: {
          title: '同一分布换一种箱宽',
          caption: '先选双峰，在加宽分箱前猜两个峰会不会都保留下来。再切到左偏与右偏，找更长的尾巴。',
          controls: [
            { key: 'shape', label: '等待分布', options: Object.entries(distributions).map(([value, shape]) => ({ value, label: shape.label })), value: 'skewed' },
            { key: 'width', label: '分箱宽度', options: [1, 2, 3, 4].map(value => ({ value: String(value), label: t`\(${value}\,\text{min}\)` })), value: '1' }
          ],
          build(v) {
            const { counts, label } = distributions[v.shape];
            const width = Number(v.width);
            const n = sum(counts);
            const data = Array.from({ length: counts.length / width }, (_, i) => {
              const low = i * width;
              return [low + width / 2, sum(counts.slice(low, low + width)) / (width * n)];
            });
            return axis([0, 12], [0, .34], '等待时间（分钟）', '密度', {
              xTicks: [0, 2, 4, 6, 8, 10, 12],
              series: [{ kind: 'bars', data, name: label, color: 'purple', width }],
              summary: t`共有 \(${n}\) 条观测，分箱宽度为 \(${width}\,\text{min}\)。样本量和总面积保持不变。`
            });
          }
        },
        recall: { prompt: '两个地区的密度曲线中，甲的顶峰更高。能断言甲有更多观测吗？', answer: t`两条密度曲线的面积都标准化为 \(1\)。顶峰可由数据更集中产生，判断样本量要另查样本计数。` }
      },
      {
        id: 'weighted-mean',
        title: '均值是谁的平均',
        hook: '三个站点公布了自己的平均等待时间。要推回“所有订单平均等多久”，每个站点需要贡献多少？',
        paragraphs: [
          t`若一个站点就是一个观测，等权均值给每站相同份额。把所有数加起来除以 \(n\)，相当于把合计资源在 \(n\) 个等份之间平分。也可用平衡来想：所有观测对均值的有符号偏差相加为 \(0\)，大小相等的偏差可以抵消。`,
          t`若观测是订单，假设站点 \(i\) 有 \(w_i\) 张订单、平均用时 \(x_i\)，这组总等待量就是 \(w_i x_i\)。把各站总等待量相加，再除以全部订单数，得到按订单加权的均值。一般情况下，\(\alpha_i=\frac{w_i}{\sum_j w_j}\) 是归一化权重，\(\sum_i\alpha_i=1\)。所有权重乘同一正数，\(\alpha_i\) 完全相同。`,
          '权重越偏向较高数值，加权均值越大。课件用县人口加权寿命，给大县更多权重。正权重下，计算结果应在最小和最大观测之间。发现这个范围被突破，先核对分母和权重单位。'
        ],
        math: [{ label: '普通与加权均值', tex: '\\bar x=\\frac{\\sum_i x_i}{n},\\qquad \\bar x_w=\\frac{\\sum_i w_i x_i}{\\sum_i w_i}', meaning: '普通均值每行等权。加权均值先明确分母代表哪一类单位。' }],
        figure: {
          title: '改变慢站接到的订单数',
          caption: '紫虚线是按站点等权的平均数，橙线按订单数加权。先预测慢站的订单增多后哪条线会动。',
          controls: [{ key: 'orders', label: '慢站订单数', min: 0, max: 100, step: 5, value: 60 }],
          build(v) {
            const n = Number(v.orders), wmean = (4 * 20 + 7 * 30 + 13 * n) / (50 + n);
            return axis([1, 15], [0, 105], '站点平均等待（分钟）', '订单数', {
              xTicks: [4, 7, 13],
              series: [
                { kind: 'bars', name: '订单数', color: 'teal', width: 1.4, data: [[4, 20], [7, 30], [13, n]] },
                { kind: 'segments', name: '等权均值', color: 'purple', dashed: true, data: [[8, 0, 8, 105]] },
                { kind: 'segments', name: '订单加权均值', color: 'orange', data: [[wmean, 0, wmean, 105]] }
              ],
              summary: t`逐站平均始终是 \(8\,\text{min}\)。三站共 \(${50 + n}\) 张订单，加权计算是 \(\bar x_w=\frac{290+13\cdot ${n}}{50+${n}}\approx ${fmt(wmean)}\,\text{min}\)。`
            });
          }
        },
        guided: {
          prompt: t`两站等待时间分别为 \(4\,\text{min}\) 和 \(10\,\text{min}\)。平均站点是 \(7\,\text{min}\)。若两站分别接单 \(90\) 和 \(10\) 张，平均订单等待多久？`,
          steps: [t`恢复两站总等待量 \(90\cdot4=360\) 与 \(10\cdot10=100\)，单位为分钟。`, t`加总后除以 \(100\) 张订单，得到 \(\frac{360+100}{100}=4.6\)。`],
          answer: t`平均订单等待 \(4.6\,\text{min}\)。权重较大的站点更快，结果靠近 \(4\,\text{min}\)。`
        }
      },
      {
        id: 'spread-variance',
        title: '知道均值后，还需要衡量波动',
        hook: t`两条公交线的平均等待都是 \(10\,\text{min}\)。其中一条大部分时候准点，另一条早晚各有一次很大的误差。怎样用一个量看到差别？`,
        paragraphs: [
          t`先看每个观测对均值的偏差 \(d_i=x_i-\bar x\)。若直接平均这些偏差，会总得到 \(0\)，因为算术平均数使左边和右边的偏差抵消。平方让所有偏差贡献为非负，特别远的点贡献会更大。`,
          t`用一批数据同时估计均值和方差时，固定前 \(n-1\) 个偏差，最后一个由偏差之和为零决定。把围绕总体均值的平方偏差与围绕样本均值的平方偏差相比较：\[\sum_i (x_i-\bar x)^2=\sum_i (x_i-\mu)^2-n(\bar x-\mu)^2.\]独立同分布抽样下，右边两项的期望分别为 \(n\sigma^2\) 与 \(n\cdot\frac{\sigma^2}{n}=\sigma^2\)。因此左边的期望为 \((n-1)\sigma^2\)。除以 \(n-1\) 后，得到的方差估计量在重复抽样中的均值就是总体方差 \(\sigma^2\)。`,
          t`如果原单位是分钟，方差是 \(\text{min}^2\)，难以直接用在业务描述里；取平方根得到标准差，单位回到 \(\text{min}\)。把每个观测都加 \(b\) 只搬动中心。把每个观测都乘 \(a\) 时，偏差乘 \(a\)，方差乘 \(a^2\)，标准差乘 \(|a|\)。`
        ],
        math: [{ label: '样本方差与标准差', tex: 's^2=\\frac{\\sum_i(x_i-\\bar x)^2}{n-1},\\qquad s=\\sqrt{s^2}', meaning: '中心偏差的平方给出每个点的贡献。样本方差至少要有两个观测。' }],
        figure: {
          title: '整体平移和散开有什么不同',
          caption: '先移动中心，追踪每段偏差有没有变长。再同时扩大各点与中心的距离，观察方差与标准差各怎么变化。',
          controls: [
            { key: 'center', label: '中心位置', min: 6, max: 10, step: 1, value: 7 },
            { key: 'spread', label: '偏差倍率', min: .5, max: 2, step: .5, value: 1 }
          ],
          build(v) {
            const center = Number(v.center), spread = Number(v.spread);
            const deviations = [-3, -1, 1, 3].map(d => d * spread);
            const s2 = sum(deviations.map(d => d ** 2)) / 3;
            const data = deviations.map((d, i) => [center + d, i + 1]);
            return axis([0, 17], [0, 5], '等待时间（分钟）', '观测编号', {
              yTicks: [1, 2, 3, 4],
              series: [
                { kind: 'segments', name: '样本均值', color: 'teal', dashed: true, data: [[center, 0, center, 5]] },
                { kind: 'segments', name: '各点到均值的偏差', color: 'orange', data: data.map(([x, y]) => [center, y, x, y]) },
                { kind: 'points', name: '四个观测', color: 'purple', data }
              ],
              summary: t`偏差依次为 \((${deviations.join(',')})\,\text{min}\)。样本方差 \(s^2\approx ${fmt(s2)}\,\text{min}^2\)，标准差 \(s\approx ${fmt(Math.sqrt(s2))}\,\text{min}\)。`
            });
          }
        },
        recall: { prompt: '会计发现每条金额都少记了同一笔固定费用，给全列补上后，样本方差怎样变化？', answer: t`\(x_i\) 与 \(\bar x\) 加同一个量，所有偏差 \(x_i-\bar x\) 都没变，因此样本方差不变。` }
      },
      {
        id: 'quartiles-boxplot',
        title: '箱线图从排序开始',
        hook: '只有最后一单变得极慢时，平均值会升高。顾客中间一半的体验也会改变吗？',
        paragraphs: [
          t`先按大小排序。观测数是奇数时，中位数是中央一项；偶数时取中间两项的平均。分位数用排序位置表达累计比例，\(Q_1\) 是第 \(25\) 百分位，\(Q_3\) 是第 \(75\) 百分位。小样本的分位数算法有不同约定，题目给规则时照用。这里示范偶数样本中对上下半分别取中位数。`,
          t`箱体长度 \(Q_3-Q_1\) 是四分位距（IQR），显示中间约一半的跨度。把 \(1.5\) 个 IQR 向箱体左右延伸，得到两道离群值界线。须线通常止于界线内最远的实际观测，界线外的点单独标注。`,
          '箱体、箱内中位数与须线分别回答中间的分散程度、中心与较远的观测。改变一个已经排在最右边的观测，只要没有改变居中观测的位置或数值，中位数与 IQR 就可以不动。均值仍会继续被拉动。'
        ],
        math: [{ label: '四分位距与离群值界线', tex: '\\mathrm{IQR}=Q_3-Q_1,\\quad L=Q_1-1.5\\,\\mathrm{IQR},\\quad U=Q_3+1.5\\,\\mathrm{IQR}', meaning: '严格越过界线的观测单独标出。须线的端点是界线以内实际出现的值。' }],
        figure: {
          title: '只改变最后一张订单',
          caption: '把最后一项逐渐拖远。先预测中位数、箱体和均值分别会不会动，再找离群标记首次出现的时刻。',
          controls: [{ key: 'last', label: '最大等待（分钟）', min: 8, max: 26, step: 1, value: 18 }],
          build(v) {
            const last = Number(v.last);
            const data = [2, 3, 4, 5, 6, 7, 8, last];
            const avg = mean(data), far = last > 13.5, whisker = far ? 8 : last;
            return axis([0, 27], [0, 2], '等待时间（分钟）', '', {
              xTicks: [0, 5, 10, 15, 20, 25],
              series: [
                { kind: 'segments', color: 'purple', name: '箱体与须线', data: [[2, 1, 3.5, 1], [7.5, 1, whisker, 1], [2, .8, 2, 1.2], [whisker, .8, whisker, 1.2], [3.5, .68, 7.5, .68], [3.5, 1.32, 7.5, 1.32], [3.5, .68, 3.5, 1.32], [7.5, .68, 7.5, 1.32]] },
                { kind: 'segments', color: 'blue', name: '中位数', data: [[5.5, .68, 5.5, 1.32]] },
                { kind: 'segments', color: 'teal', dashed: true, name: '上界线', data: [[13.5, .44, 13.5, 1.4]] },
                { kind: 'points', color: 'orange', name: '均值', data: [[avg, 1.65]] },
                { kind: 'points', color: 'rose', name: '离群值', data: far ? [[last, 1]] : [] }
              ],
              summary: t`中位数固定为 \(5.5\,\text{min}\)，IQR 固定为 \(4\,\text{min}\)。均值 \(${fmt(avg)}\,\text{min}\)。右须当前止于 \(${whisker}\,\text{min}\)。`
            });
          }
        },
        recall: { prompt: t`若最后一项是 \(14\,\text{min}\)，界线为 \(13.5\,\text{min}\)，右须应该到哪个观测？`, answer: t`\(14\,\text{min}\) 单独标出，右须止于界线以内最远的观测 \(8\,\text{min}\)。` }
      },
      {
        id: 'covariance-correlation',
        title: '把散点变成有符号的共同变化',
        hook: '采集同一批设备的运行负荷和温度。负荷高时温度常偏高，可以用怎样的计算表达这个习惯？',
        paragraphs: [
          t`每台设备贡献一对 \((x_i,y_i)\)，丢掉配对就丢掉了关联信息。从 \(\bar x,\bar y\) 画两条参考线，第一、第三象限里两个偏差同号，乘积为正；其他两个象限里乘积为负。协方差让每个点按这个乘积贡献，得到两列线性共同变动的方向。`,
          t`协方差随单位改变。若 \(y\) 换成原数值的十分之一，\(y\) 的偏差与协方差都缩为十分之一。相关系数用 \(s_xs_y\) 去掉单位，比例在 \([-1,1]\) 之间。单变量为常数时，没有可测的共同变动尺度，相关未定义。把一轴乘负数会翻转相关符号。`,
          t`\(r\) 汇总的是线性关联。一条关于横轴中心对称的抛物线上，左侧点可以抵消右侧点的乘积。知道 \(x\) 仍然能够预测 \(y\)，但样本协方差可以精确为 \(0\)。计算前先看散点，有数据组合群或曲线时尤其重要。`
        ],
        math: [{ label: '配对观测的样本协方差与相关', tex: 's_{xy}=\\frac{\\sum_i(x_i-\\bar x)(y_i-\\bar y)}{n-1},\\qquad r=\\frac{s_{xy}}{s_xs_y}', meaning: '协方差单位是两个原变量的单位之积。相关系数无单位。' }],
        figure: {
          title: '曲线关联与线性关联',
          caption: '把线性部分设为零，同时保留曲率。观察为什么散点的形状很清楚，相关系数却可能正好为零。再改变纵轴单位，比较两个量。',
          controls: [
            { key: 'linear', label: '线性部分', min: -2, max: 2, step: .25, value: 1 },
            { key: 'bend', label: '曲率', min: 0, max: 1, step: .25, value: .5 },
            { key: 'units', label: '纵轴单位', options: [{ value: '1', label: '原单位' }, { value: '.1', label: '改用十倍大的单位' }], value: '1' }
          ],
          build(v) {
            const linear = Number(v.linear), bend = Number(v.bend), units = Number(v.units);
            const x = [-3, -2, -1, 0, 1, 2, 3];
            const y = x.map(z => units * (linear * z + bend * (z ** 2 - 4)));
            const { my, dxy, dyy, corr } = momentPair(x, y);
            return axis([-3.6, 3.6], [-11 * units, 12 * units], '负荷（中心化）', '温度（中心化）', {
              series: [
                { kind: 'segments', name: '均值分界', dashed: true, color: 'teal', data: [[0, -11 * units, 0, 12 * units], [-3.6, my, 3.6, my]] },
                { kind: 'points', name: '配对数据', color: 'purple', data: x.map((z, i) => [z, y[i]]) }
              ],
              summary: t`样本协方差 \(s_{xy}\approx ${fmt(dxy / 6, 3)}\)。${dyy > 0 ? t`相关 \(r\approx ${fmt(corr, 3)}\)。` : '纵轴上所有点相同，相关未定义。'}`
            });
          }
        },
        recall: { prompt: '若把金额从元改为百元，温度保持原单位，样本相关与协方差各怎样变？', answer: t`与金额有关的每项偏差除以 \(100\)。协方差除以 \(100\)，相关的分子和分母同时除以 \(100\)，相关不变。` }
      },
      {
        id: 'line-prediction',
        title: '从散点的相关到拟合线的预测',
        hook: '一家维修中心想把工单数量换算成需要的工时。散点图显示正相关时，还缺少一个把数量变成工时的规则。',
        paragraphs: [
          t`拟合线写作 \(\widehat y=b_0+b_1x\)。帽子表示对 \(y\) 的拟合值。若 \(x\) 用工单数计、\(y\) 用小时计，\(b_1\) 的单位是每张工单对应的小时数。横轴向右移动一张工单，再看拟合线在纵轴上升或下降了多少小时。`,
          t`截距是 \(x=0\) 时的预测。若数据只来自繁忙班次，截距可能落在未观察到的区域，拿来排班前要检查模型适用范围。\(R^2\) 告诉我们拟合线相对于只猜均值，解释了样本中多少 \(y\) 的变异。它用平方偏差衡量，具体推导在第六章。`,
          '拟合线帮助预测具有类似特征的观察。若要讨论增加工单造成的工时变化，还需考虑任务难度、人员结构等变量。实际考试解释系数时，先写“预测”，再写方向、变化量、原单位。'
        ],
        math: [{ label: '线性预测变化', tex: '\\widehat y(x_2)-\\widehat y(x_1)=b_1(x_2-x_1)', meaning: '用同一条线作两次预测，可以消去截距。' }],
        figure: {
          title: '在已有数据附近与远处作预测',
          caption: '将工单数从数据范围内拖到外侧。观察直线仍给出预测，思考原始点是否支持这个预测。',
          controls: [{ key: 'target', label: '预测工单数', min: 0, max: 12, step: 1, value: 5 }],
          build(v) {
            const x = [2, 3, 4, 5, 6, 7, 8], y = [2.3, 3.6, 3.4, 5.7, 5.7, 6.2, 7.9];
            const { slope, intercept, corr } = momentPair(x, y);
            const target = Number(v.target), predict = z => intercept + slope * z;
            return axis([0, 12], [0, 12], '工单数', '总工时', {
              series: [
                { kind: 'segments', name: '拟合线', color: 'purple', data: [[2, predict(2), 8, predict(8)]] },
                { kind: 'segments', name: '范围外延长线', color: 'teal', dashed: true, data: [[0, predict(0), 2, predict(2)], [8, predict(8), 12, predict(12)]] },
                { kind: 'points', name: '已观察班次', color: 'blue', data: x.map((z, i) => [z, y[i]]) },
                { kind: 'points', name: '当前预测', color: 'orange', data: [[target, predict(target)]] }
              ],
              summary: t`增加一张工单时，拟合工时增加约 \(${fmt(slope, 3)}\,\text{h}\)。当前 \(\widehat y(${target})\approx ${fmt(predict(target))}\,\text{h},\ R^2\approx ${fmt(corr ** 2, 3)}\)。${target < 2 || target > 8 ? '当前预测超出了样本工单数的范围。' : '当前工单数在样本范围内。'}`
            });
          }
        }
      },
      {
        id: 'samples-parameters',
        title: '把眼前一批数据推广到总体',
        hook: '这个月的订单记录已经算完了。如果下个月再抽一批，结果会完全一样吗？',
        paragraphs: [
          '总体是问题想回答的全部单位，参数是总体中固定而通常未知的数值。样本只观察到部分单位。估计量是从样本计算数字的规则，估计值是规则在这批数据上跑出来的具体结果。',
          t`若想知道所有工单满足服务承诺的比例 \(p\)，可以给每张抽中的工单编码达标为 \(1\)、未达标为 \(0\)，再取样本均值 \(\widehat p\)。若这批样本有 \(80\) 单、其中 \(68\) 单达标，\(0.85\) 是当前估计值。另抽一批会产生另一个估计值，这是抽样变异。标准误衡量估计量在重复抽样中的波动。`,
          '如果抽样漏掉夜班，而夜班订单平均处理更慢，那么重复同样的抽样设计可能持续高估总体达标率。扩大只含白班的样本主要减少白班抽样噪声，问题总体仍有一块缺失。回归同样可能有遗漏变量偏误，例如教育与收入的拟合斜率还会带上家庭背景等因素。',
          '遇到总体结论，分开检查随机波动和系统偏差。较精确的数字可以来自同样有偏的规则。第八章用抽样分布讨论精度，第七章用短式与长式比较遗漏变量影响。'
        ],
        recall: { prompt: '样本标准差与估计量的标准误分别描述什么？', answer: '前者描述同一批观测之间的分散程度。后者描述用相同抽样规则重复抽样时，统计量在不同样本间的波动。' }
      }
    ],
    takeaway: ['每次读图先找观测单位、横轴单位和纵轴究竟是计数还是密度。', t`样本标准差使用 \(n-1\) 的方差再开平方，解释保留原单位。`, '相关和回归总结预测关系。总体代表性与因果解释需要检查数据如何产生。'],
    worked: {
      prompt: t`四个仓库每单平均处理时间为 \((2,4,6,8)\,\text{min}\)，订单数分别为 \((40,30,20,10)\)，每百单咨询件数为 \((3,5,7,9)\)。求订单加权时间、时间的样本标准差、两列的相关方向。`,
      steps: [t`加权时间为 \(\frac{40\cdot2+30\cdot4+20\cdot6+10\cdot8}{100}=4\,\text{min}\)，等权均值为 \(5\,\text{min}\)。`, t`等权偏差为 \((-3,-1,1,3)\,\text{min}\)，方差为 \(\frac{20}{3}\,\text{min}^2\)，标准差约 \(2.58\,\text{min}\)。`, t`咨询件数在每个仓库都比对应的处理时间数值大 \(1\)，散点落在正斜率直线上，样本相关是 \(+1\)。`],
      answer: t`\(4\,\text{min}\)、约 \(2.58\,\text{min}\)、完全正线性相关。后者只描述这里四组配对观测。`
    }
  });

  const faces = [1, 2, 3, 4];
  const dice = faces.flatMap(first => faces.map(second => [first, second]));
  const eventA = ([first]) => first <= 2;
  const eventB = ([first, second]) => first + second >= 5;
  const eventViews = {
    and: { label: '同时满足', expr: 'A\\cap B', test: point => eventA(point) && eventB(point) },
    or: { label: '至少满足一个', expr: 'A\\cup B', test: point => eventA(point) || eventB(point) },
    exclusive: { label: '恰好满足一个', expr: '(A\\cap B^c)\\cup(A^c\\cap B)', test: point => eventA(point) !== eventB(point) },
    neither: { label: '两个都不满足', expr: '(A\\cup B)^c', test: point => !eventA(point) && !eventB(point) }
  };
  const optionsFor = views => Object.entries(views).map(([value, view]) => ({ value, label: view.label }));

  window.CourseUnits.push({
    id: '02',
    title: '把随机问题拆成可以数的部分',
    english: 'Probability',
    intro: '概率题先问两件事：一次实验会落在哪些原子结果上？题目给出的信息允许哪些结果继续留在分母里？画清这两层，条件概率和贝叶斯都能按相同的方法计算。',
    goals: ['按基本结果构造样本空间和事件。', '用互斥区块推导加法、全概率与乘法规则。', '通过分母重选解释条件概率和贝叶斯。', '从交集与边缘概率检验独立。'],
    sections: [
      {
        id: 'sample-space-events',
        title: '一次实验只占一个格子',
        hook: '两枚骰子同时掷出。结果有两个数字，为什么不能先把两个数字按大小排列？',
        paragraphs: [
          t`给骰子标记“第一枚”和“第二枚”。\((1,3)\) 与 \((3,1)\) 会在不同的格子，第一枚的大小也不同。随机实验重复一次只实现一个基本结果，所有可能结果组成样本空间 \(S\)。如果两枚骰子独立且公平，每个有序格子等可能。若骰子加重，格子仍然在同一位置，但概率会变。`,
          t`事件就是一群格子。设 \(A=\{\text{第一枚}\le 2\}\)，\(B=\{\text{和}\ge 5\}\)。事件的交集 \(A\cap B\) 保留同时满足两条规则的格子；并集 \(A\cup B\) 保留满足至少一条规则的格子；\(A^c\) 保留 \(S\) 中剩下的格子。条件概率也从这里起步，只是再画一个边界。`,
          t`互斥（mutually exclusive）指不存在被两个事件共同选中的格子。穷尽（exhaustive）指每个格子都至少被选中。两者都满足得到划分（partition），于是每个格子恰好属于一组。比如按第一枚骰子的读数分组，每个结果都只落入一个组。`
        ],
        math: [{ label: '把中文逻辑改成集合运算', tex: 'A\\cap B,\\qquad A\\cup B,\\qquad A^c=S\\setminus A', meaning: '交集同时满足，并集至少满足一个，补集保留其余。' }],
        figure: {
          title: '把题目的“和”“或”标在样本空间',
          caption: t`横轴与纵轴是两枚独立公平四面骰。\(A\) 为第一枚不大于 \(2\)，\(B\) 为总和至少为 \(5\)。切换前先挑一个两条件都满足的格子，判断它在每一种事件里会不会被保留。`,
          controls: [{ key: 'mode', label: '高亮事件', options: optionsFor(eventViews), value: 'and' }],
          build(v) {
            const selected = eventViews[v.mode], hits = dice.filter(selected.test);
            return axis([.5, 4.5], [.5, 4.5], '第一枚骰子', '第二枚骰子', {
              xTicks: faces, yTicks: faces,
              series: [
                { kind: 'points', name: '其余结果', color: 'teal', data: dice.filter(point => !selected.test(point)) },
                { kind: 'points', name: selected.label, color: 'purple', data: hits }
              ],
              summary: t`事件 \(${selected.expr}\) 含 \(${hits.length}\) 个格子。所有格子等可能，概率是 \(\frac{${hits.length}}{16}\)。`
            });
          }
        },
        recall: { prompt: '连续掷三次硬币，“至少一次正面”和“至少一次反面”构成划分吗？', answer: '两事件覆盖整个样本空间，但会重叠。例如正、反、正同时属于两者，因此不构成划分。' }
      },
      {
        id: 'probability-weights',
        title: '数格子前先检查是否等可能',
        hook: '一枚偏向正面的硬币和一枚公平硬币，看起来有完全相同的样本空间。投两次至少出现一次正面的机会一样大吗？',
        paragraphs: [
          t`概率的长期频率意义是，在规则稳定的重复实验中，观察到事件的频率会围绕它的概率。用模型计算时，每个基本结果有非负权重，全空间权重和为 \(1\)，一个事件的概率等于它所包含各结果概率之和。`,
          t`若有 \(m\) 个等可能基本结果，每格权重都是 \(\frac{1}{m}\)。这里才可以使用“有利结果数除以总结果数”。若正面概率是 \(p\)，且两次独立，同一个指定顺序的概率由两个单次概率相乘。即使正反的名称没有变，各格权重也会改变。`,
          t`给定任意事件 \(A\)，它与补集 \(A^c\) 形成划分，故 \(P(A)=1-P(A^c)\)。当问题是“至少一次”时，补集往往只有一种全部失败的模式。先求这块，有时能省去许多分支计算。`
        ],
        math: [{ label: '离散样本空间上的概率', tex: 'P(A)=\\sum_{\\omega\\in A}P(\\{\\omega\\}),\\qquad P(S)=1,\\qquad P(A^c)=1-P(A)', meaning: '只有在原子结果等可能时才按结果数直接分配权重。' }],
        figure: {
          title: '同样四个结果，不同的权重',
          caption: '把正面机会从一半调高。先预测哪根柱会长得最快，再检查至少一次正面的概率是否还能按三个格子除以四计算。',
          controls: [{ key: 'head', label: '单次正面概率', min: 0.1, max: 0.9, step: 0.1, value: 0.7 }],
          build(v) {
            const p = Number(v.head), w = [p ** 2, p * (1 - p), (1 - p) * p, (1 - p) ** 2];
            return axis([.4, 4.6], [0, .85], '抛掷结果编号', '概率', {
              xTicks: [1, 2, 3, 4],
              series: [
                { kind: 'bars', name: '至少一次正面', color: 'purple', width: .66, data: w.slice(0, 3).map((prob, i) => [i + 1, prob]) },
                { kind: 'bars', name: '补集', color: 'orange', width: .66, data: [[4, w[3]]] }
              ],
              cells: { rows: ['正正', '正反', '反正', '反反'], columns: ['结果编号', '概率'], values: w.map((prob, i) => [t`\(${i + 1}\)`, t`\(${fmt(prob, 4)}\)`]), highlights: [[3, 1]] },
              summary: t`“至少一次正面”占前三根柱之和，\(1-(1-${p})^2=${fmt(1 - w[3], 4)}\)。只有 \(p=0.5\) 时，此处直接数格子得到 \(\frac34\)。`
            });
          }
        }
      },
      {
        id: 'addition-overlap',
        title: '相加时，交集只应该贡献一次',
        hook: '运营表中分别有一些订单延迟送达、一些订单漏发。为什么把两列占比相加，通常会高估受影响的订单比例？',
        paragraphs: [
          t`把全部订单分成“只发生 \(A\)”“只发生 \(B\)”“两者都发生”“两个都没有”四格。这四格互斥且穷尽。事件 \(A\) 的总概率包含一个只发生格和一个共同发生格。把 \(P(A)\) 与 \(P(B)\) 直接相加，共同发生格被记两遍。`,
          t`要算“至少一种”，只扣掉一次重复。要算“恰好一种”，两张名单里的共同部分都要扣掉。要求“都不发生”，用并集的补集最简洁。知道并集时也能反推共同发生格。`,
          t`检验一组给定概率是否可能，交集至少是 \(\max(0,P(A)+P(B)-1)\)，最多是 \(\min(P(A),P(B))\)。这仅是“四格概率都非负”的另一种写法。考试填完四格后加总，应恰好等于 \(1\)。`
        ],
        math: [{ label: '并集与恰好一个', tex: 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B),\\qquad P(\\text{恰好一个})=P(A\\cup B)-P(A\\cap B)', meaning: '交集在并集中保留一份，在“恰好一个”中全部移除。' }],
        figure: {
          title: '边缘不变，交集可以变化',
          caption: t`固定 \(P(A)=0.45\)、\(P(B)=0.60\)。将交集调大之前，先猜“至少一个”和“两个都没有”怎样变化。`,
          controls: [{ key: 'overlap', label: '交集概率（百分数）', min: 5, max: 45, step: 1, value: 25 }],
          build(v) {
            const both = Number(v.overlap) / 100, a = .45 - both, b = .60 - both, neither = both - .05;
            return axis([.5, 4.5], [0, .6], '互斥区块编号', '概率', {
              xTicks: [1, 2, 3, 4],
              series: [
                { kind: 'bars', name: '只发生其中一个', data: [[1, a], [3, b]], color: 'teal', width: .7 },
                { kind: 'bars', name: '同时发生', data: [[2, both]], color: 'purple', width: .7 },
                { kind: 'bars', name: '都未发生', data: [[4, neither]], color: 'orange', width: .7 }
              ],
              cells: { rows: [t`仅 \(A\)`, '两者都有', t`仅 \(B\)`, '两个都没有'], columns: ['区块编号', '概率'], values: [a, both, b, neither].map((prob, i) => [t`\(${i + 1}\)`, t`\(${fmt(prob)}\)`]) },
              summary: t`至少一个的概率为 \(${fmt(1 - neither)}\)，恰好一个的概率为 \(${fmt(a + b)}\)。交集每增加一个百分点，至少一个减少一个百分点，恰好一个减少两个百分点。`
            });
          }
        },
        guided: {
          prompt: t`\(P(A)=0.52,\ P(B)=0.33,\ P(A\cup B)=0.70\)。问仅 \(A\) 与两个都没有分别是多少？`,
          steps: [t`先恢复交集 \(0.52+0.33-0.70=0.15\)。`, t`仅 \(A\) 为 \(0.52-0.15=0.37\)。两者皆未发生为 \(1-0.70=0.30\)。`],
          answer: t`仅 \(A\) 的概率为 \(0.37\)，两个都没有的概率为 \(0.30\)。`
        }
      },
      {
        id: 'conditional-denominator',
        title: '条件概率改变了分母',
        hook: '当有人告诉你两枚骰子的总和已经达到门槛，原来所有格子仍有资格放在分母里吗？',
        paragraphs: [
          t`竖线右边是已经给定的信息。\(P(A\mid B)\) 把 \(B\) 当成新的范围。在这范围内同时属于 \(A\) 的概率质量是 \(P(A\cap B)\)，相对于整个 \(B\) 的质量归一化。若 \(P(B)=0\)，不能按这条式子归一。`,
          t`交换条件的方向，交集仍是同一块，参考组却变了。比如总和至少 \(5\) 的有 \(10\) 格，第一枚至多 \(2\) 的有 \(8\) 格，两者重叠 \(3\) 格。于是 \(P(A\mid B)=\frac{3}{10}\)，\(P(B\mid A)=\frac{3}{8}\)。`,
          t`乘法规则反向使用同一关系：已知 \(P(B)\) 与组内比例 \(P(A\mid B)\)，就能求这整条路径占总体的比例。树图中从根走到叶，沿路径相乘；回头看某信号来自几条互斥路径时，再相加。`
        ],
        math: [{ label: '条件化与回到总体', tex: 'P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)},\\qquad P(A\\cap B)=P(B)P(A\\mid B)', meaning: '左式缩小到已有信息的范围，右式把同一小组中的比例还原为总体概率。' }],
        figure: {
          title: '同一交集，交换条件后重算',
          caption: t`沿用四面骰的事件 \(A,B\)。选一个分母后，先排除图例中的“排除结果”，再数交集。橙点一直是共同结果。`,
          controls: [{ key: 'given', label: '已知事件', options: [{ value: 'B', label: t`已知 \(B\)` }, { value: 'A', label: t`已知 \(A\)` }], value: 'B' }],
          build(v) {
            const given = v.given === 'B' ? eventB : eventA;
            const target = v.given === 'B' ? 'A' : 'B';
            const both = point => eventA(point) && eventB(point);
            const count = dice.filter(given).length;
            return axis([.5, 4.5], [.5, 4.5], '第一枚骰子', '第二枚骰子', {
              xTicks: faces, yTicks: faces,
              series: [
                { kind: 'points', name: '排除结果', color: 'blue', data: dice.filter(point => !given(point)) },
                { kind: 'points', name: '保留但非交集', color: 'teal', data: dice.filter(point => given(point) && !both(point)) },
                { kind: 'points', name: '交集', color: 'orange', data: dice.filter(both) }
              ],
              summary: t`分子是共同的 \(3\) 格，分母现在含 \(${count}\) 格。所以 \(P(${target}\mid ${v.given})=\frac{3}{${count}}=${3 / count}\)。`
            });
          }
        },
        recall: { prompt: t`若只知道 \(P(A\mid B)=0.7\)，可以直接推出 \(P(B\mid A)=0.7\) 吗？`, answer: t`两个方向共用交集，分母各为 \(P(B)\) 与 \(P(A)\)。还需要这些边缘概率的关系。` }
      },
      {
        id: 'event-independence',
        title: '独立性是知道一项之后原概率不变',
        hook: '两套报警器都可能报错。只知道各自的误报率，能否直接相乘得到同时误报的概率？',
        paragraphs: [
          t`独立（independence）是这个乘法成立的条件。\(\Pr(A\cap B)=\Pr(A)\Pr(B)\) 时，如果给定事件概率为正，公式还可写成 \(P(A\mid B)=P(A)\) 或 \(P(B\mid A)=P(B)\)。即学习到一件事发生后，对另一件事的判断不变。`,
          t`两个正概率事件若互斥，已知其中一个发生，另一个一定没发生。交集是 \(0\)，边缘乘积却大于 \(0\)，所以互斥的正概率事件不能独立。若其中一件的概率为 \(0\)，用乘积公式处理，不能用分母为零的条件式。`,
          '有共同结果也可以独立。投两次公平硬币，事件“第一次正面”和“两次投掷相同”各占一半，交集只含正正，恰好占四分之一。验证时找交集与各边缘概率，名字是否听起来有关不能替代计算。'
        ],
        math: [{ label: '独立检验的两种写法', tex: 'P(A\\cap B)=P(A)P(B)\\quad\\Longleftrightarrow\\quad P(A\\mid B)=P(A)\\quad(P(B)>0)', meaning: '两种等式用一条乘法规则互相推出。边缘概率为零时用左侧。' }],
        figure: {
          title: '比较总体概率与条件概率',
          caption: t`实验固定 \(P(A)=0.4,\ P(B)=0.5\)。先算出独立所需的交集，再用滑块验证是哪一个交集值让两根柱一样高。`,
          controls: [{ key: 'joint', label: '交集概率（百分数）', min: 0, max: 40, step: 1, value: 10 }],
          build(v) {
            const joint = Number(v.joint) / 100;
            return axis([.4, 2.6], [0, 1], '比较组编号', '发生 A 的概率', {
              xTicks: [1, 2],
              series: [
                { kind: 'bars', name: '全部结果', color: 'teal', data: [[1, .4]], width: .58 },
                { kind: 'bars', name: t`只看 \(B\)`, color: 'purple', data: [[2, joint / .5]], width: .58 }
              ],
              summary: t`左柱 \(P(A)=0.4\)，右柱 \(P(A\mid B)=${fmt(joint / .5)}\)。交集当前为 \(${fmt(joint)}\)，而边缘乘积为 \(0.4\cdot0.5=0.2\)。${Number(v.joint) === 20 ? '本设置下两事件独立。' : '本设置下两事件依赖。'}`
            });
          }
        }
      },
      {
        id: 'total-probability',
        title: '全概率把分开的来源合回去',
        hook: '三个班次各有不同的故障率。整座工厂的故障率是三个班次的故障率直接平均吗？',
        paragraphs: [
          t`令事件 \(A_i\) 是产品来自第 \(i\) 个班次，\(D\) 是出现故障。每件东西恰好来自一个班次，所以唯一地落在某条路径上。事件 \(D\) 分解为 \(A_i\cap D\) 的互斥并，整体概率就是所有班次故障贡献之和。`,
          t`求一条路径的权重时，先乘该班次产量占比 \(P(A_i)\)，再乘其组内故障率 \(P(D\mid A_i)\)。总和是按组大小加权的平均，和第一章把站点等待时间转成订单等待时间的算法一样。`,
          '先分组再相加依赖于划分。如果两个组重叠会重复计数，如果遗漏某种产品来源会少一条路径。检查各组先验比例是否合为一。给定组内比例时，它们是以各自组为分母的，通常不需要加为一。'
        ],
        math: [{ label: '全概率公式', tex: 'P(D)=\\sum_i P(A_i\\cap D)=\\sum_i P(A_i)P(D\\mid A_i)', meaning: '各个正概率分组两两互斥且覆盖所有可能来源。' }],
        figure: {
          title: '各班风险固定时，组成变化会怎样',
          caption: '把部分产量从早班移到夜班。先预测整体故障率，再找哪个班次对故障总量贡献最大。夜班组内风险最高，但贡献还要看产量。',
          controls: [{ key: 'night', label: '夜班产量份额（百分数）', min: 5, max: 50, step: 5, value: 15 }],
          build(v) {
            const night = Number(v.night) / 100;
            const weights = [.55 - night, .45, night], rates = [.04, .10, .20];
            const paths = weights.map((weight, i) => weight * rates[i]);
            return axis([.4, 3.6], [0, .11], '班次编号', '占全体的故障概率', {
              xTicks: [1, 2, 3],
              series: [{ kind: 'bars', name: '路径的联合概率', color: 'purple', data: paths.map((prob, i) => [i + 1, prob]), width: .65 }],
              cells: { rows: ['早班', '中班', '夜班'], columns: ['班次编号', '产量占比', '组内故障率', '总体贡献'],
                values: weights.map((weight, i) => [t`\(${i + 1}\)`, t`\(${percent(weight)}\%\)`, t`\(${percent(rates[i])}\%\)`, t`\(${percent(paths[i])}\%\)`]) },
              summary: t`整体故障率由全部柱相加，\(P(D)=${paths.map(prob => fmt(prob, 4)).join('+')}=${fmt(sum(paths), 4)}\)。`
            });
          }
        }
      },
      {
        id: 'bayes-reversal',
        title: '贝叶斯：看见信号后，反查来源',
        hook: '仓库湿度检测器很少漏报。它一报警，包裹受潮的机会就一定和检测器的识别率一样高吗？',
        paragraphs: [
          t`令 \(W\) 表示受潮，\(C\) 表示报警。一个检测性能数字 \(P(C\mid W)\) 回答受潮后会否报警。我们真正关心 \(P(W\mid C)\)，要把所有报警作为分母。报警包括受潮后的真报警，也包括干燥包裹的误报。`,
          t`先把两条路径的概率写成联合概率。受潮且报警是 \(P(W)P(C\mid W)\)，干燥且报警是 \(P(W^c)P(C\mid W^c)\)。求和得到 \(P(C)\)，目标路径除以这份总量。若受潮率很低，干燥货数量很大，即使干燥货的误报率不高，也可能贡献许多假报警。`,
          t`\(P(W)\) 是看到报警以前的基准率或先验（prior），\(P(W\mid C)\) 是新信息后的概率（posterior）。经济学的不完全信息博弈也用同样推理：买方先有市场质量的基准比例，看到卖方披露某个信息后，按不同质量下出现这个信号的机会更新判断。`
        ],
        math: [{ label: '贝叶斯更新', tex: 'P(W\\mid C)=\\frac{P(W)P(C\\mid W)}{P(W)P(C\\mid W)+P(W^c)P(C\\mid W^c)}', meaning: '想求的原因占多少，要除以所有能产生同一观察的路径。' }],
        figure: {
          title: '用预期条数看基准率',
          caption: t`从 \(1000\) 件想象中的包裹出发。降低受潮基准率之前，猜真报警与误报的数量会如何变化。图横向分开这两种来源。`,
          controls: [
            { key: 'prior', label: '受潮基准率（百分数）', min: 1, max: 40, step: 1, value: 8 },
            { key: 'hit', label: '该报就报的概率（百分数）', min: 60, max: 100, step: 5, value: 90 },
            { key: 'falseAlarm', label: '干燥货误报率（百分数）', min: 1, max: 20, step: 1, value: 5 }
          ],
          build(v) {
            const prior = Number(v.prior) / 100, hit = Number(v.hit) / 100, falseAlarm = Number(v.falseAlarm) / 100;
            const trueCount = 1000 * prior * hit, falseCount = 1000 * (1 - prior) * falseAlarm;
            return axis([.4, 2.6], [0, Math.max(100, trueCount, falseCount) * 1.1], '报警来源编号', '预期报警条数', {
              xTicks: [1, 2],
              series: [
                { kind: 'bars', name: '受潮后报警', color: 'purple', data: [[1, trueCount]], width: .6 },
                { kind: 'bars', name: '干燥货误报', color: 'orange', data: [[2, falseCount]], width: .6 }
              ],
              summary: t`预期真报 \(${fmt(trueCount, 1)}\) 件、误报 \(${fmt(falseCount, 1)}\) 件。收到报警后，受潮比例约 \(\frac{${fmt(trueCount, 1)}}{${fmt(trueCount + falseCount, 1)}}=${percent(trueCount / (trueCount + falseCount))}\%\)。`
            });
          }
        },
        recall: { prompt: '保持真报率与误报率不变，稀有事件变得更罕见时，阳性报告中的真阳比例怎样变？', answer: '会下降。每千件的真报警变少，而来自常见组的误报警变多，导致真阳在总报警中所占份额变小。' }
      }
    ],
    takeaway: ['读题先写样本空间、事件条件和目标概率。', '同一路径乘，互斥路线加，条件求比例。', '独立和互斥要用不同的判定规则。贝叶斯分母包括所有能产生观察信号的路径。'],
    worked: {
      prompt: t`社区活动有 \(30\%\) 的来访者从外区赶来。外区来访者有 \(80\%\) 搭地铁，其余人有 \(20\%\) 搭地铁。求搭地铁和已搭地铁者来自外区的概率，并检验来源与搭地铁是否独立。`,
      steps: [
        t`设 \(A\) 表示来自外区，\(B\) 表示搭地铁。\(P(A\cap B)=0.30\cdot0.80=0.24\)，\(P(A^c\cap B)=0.70\cdot0.20=0.14\)。`,
        t`所有搭地铁的概率是 \(P(B)=0.24+0.14=0.38\)。条件分母改成他们后，\(P(A\mid B)=\frac{0.24}{0.38}\approx0.632\)。`,
        t`\(0.632\ne 0.30=P(A)\)，获知搭地铁改变了来源概率，所以不独立。`
      ],
      answer: t`搭地铁的概率为 \(38\%\)，搭地铁者来自外区的概率约 \(63.2\%\)。来源和搭地铁依赖。`
    }
  });

  function choose(n, k) {
    if (k < 0 || k > n) return 0;
    const count = Math.min(k, n - k);
    let result = 1;
    for (let i = 1; i <= count; i++) result = result * (n - i + 1) / i;
    return result;
  }

  const coinOutcomes = ['正', '反'].flatMap(a => ['正', '反'].flatMap(b => ['正', '反'].map(c => [a, b, c])));
  const binomialPMF = (n, p) => Array.from({ length: n + 1 }, (_, k) => [k, choose(n, k) * p ** k * (1 - p) ** (n - k)]);

  window.CourseUnits.push({
    id: '03',
    title: '用随机变量看见完整的分布',
    english: 'Discrete random variables',
    intro: '同一串实验结果可以回答不同问题。扔完硬币后，我们可以数正面，也可以找第一次正面的位置。先确定随机变量怎么从结果中取数，再用概率质量、累积概率与期望统一处理这些问题。',
    goals: ['把基本结果映射成取值，再从事件加总得到概率质量。', '用 PMF 和 CDF 在恰好、至多、至少之间切换。', '从概率加权推导期望、方差和线性变换。', '按固定次数与停止条件辨别 Bernoulli、几何、二项及其他计数模型。'],
    sections: [
      {
        id: 'outcomes-to-numbers',
        title: '一个数可以代表多种实验结果',
        hook: '抛三次硬币后，只报告正面个数会丢掉顺序。这个丢失正好让我们把相同个数的结果归到一组。',
        paragraphs: [
          t`随机变量（random variable）是从实验结果到数值的规则。大写 \(X\) 指抽样前的整个规则，小写 \(x\) 指规则可能给出的某个值。若 \(X\) 是正面数，正反正与反正正是不同实验结果，却都有 \(X=2\)。要算 \(P(X=2)\)，从样本空间取出所有被映射到 \(2\) 的结果，并相加。`,
          t`一个随机变量若取值能逐个列举，就是离散的。支持集（support）可以有限，如 \(\{0,1,2,3\}\)；也可以可数无限，如尝试次数 \(\{1,2,3,\ldots\}\)。连续测量会在下一章用密度建模。`,
          t`概率质量函数（PMF）为每个取值分配一份概率。每份非负，支持集外质量为 \(0\)，总和为 \(1\)。这两个性质来自原子实验结果不会被遗漏或重复分配。若题目用表格给出带未知常数的 PMF，先用总和为一解常数，再检查没有负概率。`
        ],
        math: [{ label: '从实验结果加总出 PMF', tex: 'f(x)=P(X=x)=\\sum_{\\omega:X(\\omega)=x}P(\\{\\omega\\}),\\qquad \\sum_x f(x)=1', meaning: '把产生同一个取值的实验结果汇到同一根柱。' }],
        figure: {
          title: '给定一个柱，反找它由哪些结果构成',
          caption: '依次高亮不同正面数。先从三次结果的列表圈出属于该组的项，再读图上的合计。改动单次正面概率会改质量，分组成员保持原样。',
          controls: [
            { key: 'pick', label: '正面个数', min: 0, max: 3, step: 1, value: 2 },
            { key: 'coin', label: '单次正面概率', min: .1, max: .9, step: .1, value: .5 }
          ],
          build(v) {
            const target = Number(v.pick), p = Number(v.coin);
            const records = coinOutcomes.map(outcome => {
              const k = outcome.filter(face => face === '正').length;
              return { outcome: outcome.join(''), k, weight: p ** k * (1 - p) ** (3 - k) };
            });
            const pmf = binomialPMF(3, p);
            return axis([-.5, 3.5], [0, 1], '正面数', '概率质量', {
              xTicks: [0, 1, 2, 3],
              series: [
                { kind: 'bars', name: '其他正面数', color: 'teal', data: pmf.filter(([x]) => x !== target), width: .66 },
                { kind: 'bars', name: '当前正面数', color: 'purple', data: [pmf[target]], width: .66 }
              ],
              cells: { rows: records.map(row => row.outcome), columns: ['正面数', '结果概率'], values: records.map(row => [t`\(${row.k}\)`, t`\(${fmt(row.weight, 4)}\)`]),
                highlights: records.flatMap((row, i) => row.k === target ? [[i, 0], [i, 1]] : []) },
              summary: t`高亮的 \(${choose(3, target)}\) 个顺序加起来给出 \(P(X=${target})=${fmt(pmf[target][1], 4)}\)。每个高亮顺序有相同的正面数，因而在独立同概率试验下权重相等。`
            });
          }
        },
        recall: { prompt: '两次掷骰子，定义最大值与最小值为两个不同随机变量。它们能基于同一个样本空间吗？', answer: '能。基本结果是同一对有序读数，两条规则只是把同一个结果映射成不同数值。' }
      },
      {
        id: 'pmf-to-cdf',
        title: '把柱子的质量从左往右累加',
        hook: '客户问“最多会买两件”的概率。图中正好两件的柱子只计算了一部分，其他哪些柱子也要包含？',
        paragraphs: [
          t`累积分布函数（CDF）\(F(x)=P(X\le x)\) 把阈值左边及阈值本身的所有质量加起来。对每个实数 \(x\) 都有定义，哪怕它不在支持集。没有质量的区间内保持平坦，遇到有质量的点就跳一次。用实心点表示跳后的值，因为条件包含“等于”。`,
          t`从 CDF 反推 \(\Pr(X=x)\)，取跳高 \(F(x)-F(x^-)\)。一般区间 \(P(a<X\le b)=F(b)-F(a)\)。若左端点也应纳入，把从 \(F(b)\) 减掉的量换成 \(F(a^-)\)。整数型时 \(F(k^-)=F(k-1)\)。`,
          t`语言和端点要一一对应。“至多 \(k\)”是 \(X\le k\)。整数型“至少 \(k\)”的补集是 \(X\le k-1\)；“超过 \(k\)”的补集才是 \(X\le k\)。做题先写成不等式，随后检查是否要保留跳点的那一份质量。`
        ],
        math: [{ label: '累积与反推单点', tex: 'F(x)=\\sum_{y\\le x}f(y),\\quad f(x)=F(x)-F(x^-),\\quad P(X\\ge k)=1-F(k-1)\\ (X\\text{ 整数型})', meaning: '累积分布由从左到右的加法产生，取差可以拆回质量。' }],
        figure: {
          title: '把同一阈值用柱形和阶梯读两遍',
          caption: '拖动阈值跨过一个整数。先猜累积概率会在哪些位置跳，再切换柱形和阶梯。阶梯中的实心点代表跳后高度。',
          controls: [
            { key: 'threshold', label: '累积阈值', min: -1, max: 4, step: .25, value: 1 },
            { key: 'view', label: '观察方式', options: [{ value: 'pmf', label: 'PMF 中被加总的柱' }, { value: 'cdf', label: 'CDF 的阶梯' }], value: 'cdf' }
          ],
          build(v) {
            const x = Number(v.threshold);
            const pmf = [[0, .1], [1, .3], [2, .4], [3, .2]];
            const cdf = z => fmt(sum(pmf.filter(([k]) => k <= z).map(([, prob]) => prob)));
            const jump = pmf.find(([k]) => k === x)?.[1] || 0;
            const showCDF = v.view === 'cdf';
            const series = showCDF ? [
              { kind: 'segments', name: '右连续平台', color: 'purple', data: [-1, 0, 1, 2, 3].map((k, i) => [k, cdf(k), i < 4 ? k + 1 : 4.2, cdf(k)]) },
              { kind: 'points', name: '跳后高度', color: 'purple', data: pmf.map(([k]) => [k, cdf(k)]) },
              { kind: 'points', name: '当前阈值读数', color: 'orange', data: [[x, cdf(x)]] }
            ] : [
              { kind: 'bars', name: '进入累计的质量', color: 'purple', width: .64, data: pmf.filter(([k]) => k <= x) },
              { kind: 'bars', name: '尚未进入累计的质量', color: 'teal', width: .64, data: pmf.filter(([k]) => k > x) }
            ];
            return axis([-1.2, 4.3], [0, 1.12], '件数或阈值', showCDF ? '累积概率' : '概率质量', {
              xTicks: [-1, 0, 1, 2, 3, 4],
              series,
              summary: t`\(F(${x})=${cdf(x)}\)，恰好等于该阈值的质量 \(P(X=${x})=${jump}\)。前者包含所有左边的质量，后者只量当前跳高。`
            });
          }
        },
        guided: {
          prompt: t`某个非负整数变量满足 \(F(1)=0.40\)、\(F(2)=0.80\)。求 \(P(X=2)\) 和 \(P(X\ge2)\)。`,
          steps: [t`恰好 \(2\) 是在阈值 \(2\) 的跳量，\(0.80-0.40=0.40\)。`, t`至少 \(2\) 正好排除 \(0,1\)，所以 \(1-F(1)=0.60\)。`],
          answer: t`单点概率 \(0.40\)，右尾含端点的概率 \(0.60\)。`
        }
      },
      {
        id: 'moments-transformations',
        title: '用概率当重量，读出位置与风险',
        hook: '如果抽奖有许多种奖金，每一种的概率不同，公平票价要怎样算？换算实际收益时又会发生什么？',
        paragraphs: [
          t`期望 \(E(X)\) 把每个取值 \(x\) 按其出现的概率加权。它是大量重复时平均数趋近的数值，可以不是某次可实现的结果。例如一次获 \(1\) 元或 \(3\) 元、各半概率时，\(E(X)=2\,\text{元}\)。此游戏以 \(2\,\text{元}\) 定价时，风险中性参与者的预期净收益是零。`,
          t`若从奖励 \(X\) 计算新量 \(g(X)\)，先把各个奖励替换成 \(g(x)\)，再用原概率加权。一般不能先求均值再做非线性变换。设 \(X\) 等可能取无单位的 \(1\) 和 \(3\)。先取倒数再平均，得到 \(E\!\left(\frac{1}{X}\right)=\frac{1+\frac13}{2}=\frac23\)。若先平均再取倒数，则 \(\frac{1}{E(X)}=\frac12\)。`,
          t`方差是 \((X-\mu)^2\) 的期望。平方展开 \(E(X^2)-2\mu E(X)+\mu^2\)，中间的 \(E(X)=\mu\)，于是得到快捷式 \(E(X^2)-\mu^2\)。若支付金额都乘 \(a\) 再补贴 \(b\)，均值同样乘加；距中心的偏差只乘 \(a\)，方差乘 \(a^2\)，标准差乘 \(|a|\)。对方差的影响也适用于连续分布。`
        ],
        math: [
          { label: '对结果变换后求期望', tex: 'E[g(X)]=\\sum_x g(x)f(x),\\qquad \\operatorname{Var}(X)=E(X^2)-[E(X)]^2', meaning: '先算每个新取值，再用原来的概率加权。方差中需要两个不同的矩。' },
          { label: '线性变换', tex: 'E(aX+b)=aE(X)+b,\\quad \\operatorname{Var}(aX+b)=a^2\\operatorname{Var}(X),\\quad \\operatorname{sd}(aX+b)=|a|\\operatorname{sd}(X)', meaning: '平移从偏差中抵消，比例影响风险尺度。' }
        ],
        figure: {
          title: '把支付比例和固定费用放到图上',
          caption: '先只提高固定补贴，观察分布的位置。再把支付倍数改成负数，比较均值方向与标准差的正值。',
          controls: [
            { key: 'scale', label: '支付倍数', options: [-2, -1, 0, 1, 2].map(value => ({ value: String(value), label: t`\(${value}\)` })), value: '1' },
            { key: 'bonus', label: '固定补贴（元）', min: -3, max: 5, step: 1, value: 0 }
          ],
          build(v) {
            const a = Number(v.scale), b = Number(v.bonus);
            const original = [[-2, .35], [2, .4], [8, .25]];
            const originalMean = sum(original.map(([x, prob]) => x * prob));
            const variance = sum(original.map(([x, prob]) => (x - originalMean) ** 2 * prob));
            const mu = a * originalMean + b;
            const points = a === 0 ? [[b, 1]] : original.map(([x, prob]) => [a * x + b, prob]).sort((x, y) => x[0] - y[0]);
            return axis([-22, 22], [0, 1.08], '回报（元）', '概率质量', {
              xTicks: [-20, -10, 0, 10, 20],
              series: [
                { kind: 'bars', name: '变换后回报', color: 'purple', data: points, width: 1.1 },
                { kind: 'segments', name: '变换后均值', color: 'orange', dashed: true, data: [[mu, 0, mu, 1.04]] }
              ],
              summary: t`原均值 \(${fmt(originalMean)}\,\text{元}\)，原标准差约 \(${fmt(Math.sqrt(variance))}\,\text{元}\)。目前 \(Y=(${a})X+(${b})\)，\(E(Y)=${fmt(mu)}\,\text{元}\)，\(\operatorname{sd}(Y)\approx${fmt(Math.abs(a) * Math.sqrt(variance))}\,\text{元}\)。`
            });
          }
        }
      },
      {
        id: 'first-success',
        title: '单次成败与首次成功：等待怎么产生长尾',
        hook: '每次请求都有机会成功。等到第一次成功，发生在第几次由哪些事件共同决定？',
        paragraphs: [
          t`Bernoulli 随机变量 \(I\) 是一次试验的成功指示，成功为 \(1\)、失败为 \(0\)。若成功概率是 \(p\)，则 \(E(I)=p\)。因为 \(I^2=I\)，它的方差是 \(E(I^2)-[E(I)]^2=p(1-p)\)。这个简单变量可以用来表达是否回信、是否购买、是否报名。`,
          t`独立地以同一 \(p\) 重试，记 \(T\) 为直到首次成功所用的总次数。\(T=k\) 只能由一种顺序产生：先 \(k-1\) 次失败，再成功。概率是 \((1-p)^{k-1}p\)。支持从 \(1\) 开始，因为最早第一次就会成功。`,
          t`在前 \(k\) 次内至少成功一次，用补集：这 \(k\) 次全失败的概率为 \((1-p)^k\)，所以 \(P(T\le k)=1-(1-p)^k\)。右尾 \(P(T>k)=(1-p)^k\) 衰减但不会突然截断，较小 \(p\) 下，较少出现的超长等待会把均值拉到中位数右侧。有限样本仍有抽样波动。`,
          t`首次成功的期望是 \(\frac1p\)。设平均还需尝试 \(m\) 次。先付出一次尝试，以 \(1-p\) 的概率失败并回到同样的平均等待，故 \(m=1+(1-p)m\)。这个平均值描述重复试验的结果，单次等待可以高得多或低得多。`
        ],
        math: [
          { label: 'Bernoulli 指示', tex: 'P(I=1)=p,\\quad P(I=0)=1-p,\\quad E(I)=p,\\quad \\operatorname{Var}(I)=p(1-p)', meaning: '每个单位用是否成功编码。' },
          { label: '几何分布（含成功试验）', tex: 'P(T=k)=(1-p)^{k-1}p,\\quad P(T\\le k)=1-(1-p)^k,\\quad E(T)=\\frac{1}{p},\\quad \\operatorname{Var}(T)=\\frac{1-p}{p^2}', meaning: t`\(k=1,2,\ldots\)。此课程数总尝试次数，有些其他教材会数失败次数。` }
        ],
        figure: {
          title: '第几次成功，与到此为止',
          caption: '减小成功概率，先猜坐标右端之外的概率会变大还是变小。面板给出图中显示范围之外仍存在的质量。',
          controls: [
            { key: 'p', label: '单次成功概率', min: .05, max: .9, step: .05, value: .2 },
            { key: 'stop', label: '查看的尝试次数', min: 1, max: 12, step: 1, value: 4 }
          ],
          build(v) {
            const p = Number(v.p), k = Number(v.stop), q = 1 - p;
            const pmf = Array.from({ length: 12 }, (_, i) => [i + 1, q ** i * p]);
            return axis([.5, 12.5], [0, Math.max(.18, p * 1.09)], '首次成功所在次数', '概率质量', {
              xTicks: [1, 2, 4, 6, 8, 10, 12],
              series: [
                { kind: 'bars', name: '该次以前成功', color: 'teal', width: .68, data: pmf.filter(([x]) => x < k) },
                { kind: 'bars', name: '恰是所选次数', color: 'orange', width: .68, data: [pmf[k - 1]] },
                { kind: 'bars', name: '该次之后成功', color: 'purple', width: .68, data: pmf.filter(([x]) => x > k) }
              ],
              summary: t`恰好 \(P(T=${k})\approx${fmt(q ** (k - 1) * p, 4)}\)，前 \(${k}\) 次内 \(P(T\le${k})\approx${fmt(1 - q ** k, 4)}\)。图外右侧还剩 \(P(T>12)\approx${fmt(q ** 12, 5)}\)，平均尝试数约 \(${fmt(1 / p)}\)。`
            });
          }
        }
      },
      {
        id: 'counting-slots',
        title: '排列与组合：什么时候安排顺序算新结果',
        hook: '从一组候选人挑两个人，担任完全相同的岗位或分别担任两个角色，会得到一样多种选法吗？',
        paragraphs: [
          t`把不同人放进有区别的空位。第一位有 \(n\) 种选择，第二位剩 \(n-1\) 种，依次乘到第 \(k\) 个位置。全部排满出现 \(n!\)。只填 \(k\) 位，不再乘剩余 \(n-k\) 人的排列，因此排列数是 \(\frac{n!}{(n-k)!}\)。`,
          t`只关心选出哪 \(k\) 个时，每组选中的成员都在上一步被按位置重复数了 \(k!\) 次。把排列数除以 \(k!\)，得到组合数。比较的是对象占不同位置与否，而非题中有没有出现“顺序”这个词。例如首席与副手是有区别的两个位置。`,
          t`二项概率里的“成功位置”也是组合。一共 \(n\) 次试验，只选择哪些 \(k\) 个位置成功。同一批成功位置没有额外的内部分工，因此使用组合数。之后每个由这些位置确定的完整成败顺序贡献同一份概率。`
        ],
        math: [{ label: '阶乘、排列与组合', tex: 'n!=n(n-1)\\cdots 1,\\quad P(n,k)=\\frac{n!}{(n-k)!},\\quad \\binom nk=\\frac{P(n,k)}{k!},\\qquad 0!=1', meaning: '选择的位置是否不同，决定是否除以所选对象自身的排序数。' }],
        figure: {
          title: '从同一个候选池，在两种选法之间切换',
          caption: '预测角色相同与角色各异时的数量比。切换所选人数，检查这个倍数取决于池子大小还是选择人数。',
          controls: [
            { key: 'n', label: '候选人数', min: 3, max: 9, step: 1, value: 6 },
            { key: 'k', label: '所选人数', min: 1, max: 3, step: 1, value: 2 }
          ],
          build(v) {
            const n = Number(v.n), k = Number(v.k);
            const divisor = Array.from({ length: k }, (_, i) => i + 1).reduce((prod, n) => prod * n, 1);
            const groups = choose(n, k), ordered = groups * divisor;
            return axis([.4, 2.6], [0, ordered * 1.15], '选法编号', '可能的选法数', {
              xTicks: [1, 2],
              series: [
                { kind: 'bars', name: '角色不同', color: 'purple', width: .58, data: [[1, ordered]] },
                { kind: 'bars', name: '角色相同', color: 'teal', width: .58, data: [[2, groups]] }
              ],
              summary: t`角色不同有 \(${ordered}\) 种，角色相同有 \(${groups}\) 种。每组选出的成员在第一种算法中被计 \(${k}!=${divisor}\) 次。`
            });
          }
        }
      },
      {
        id: 'binomial-count',
        title: '二项分布：试验都做完，再数成功',
        hook: '售票超过了场地容量。活动结束前最多只需要知道到场人数，谁先进场对计数没有影响。',
        paragraphs: [
          t`二项随机变量记录固定 \(n\) 次试验的成功数。每一次可编码为 Bernoulli 指示；试验相互独立，成功概率 \(p\) 保持相同。随机变量是总成功次数，因此支持集为 \(0,1,\ldots,n\)。如果试验次数随第一次成功而停止，模型变成了几何。`,
          t`给定某一种固定的成功位置，例如指定第 \(1\) 次和第 \(3\) 次通过，其概率是 \(p^2(1-p)^{n-2}\)。换一组成功位置，同样乘相同数量的 \(p\) 与 \(1-p\)。总共有 \(\binom nk\) 组，组合数负责把这些互斥顺序合起来。`,
          t`写成 \(X=I_1+\cdots+I_n\) 可以直接推导期望 \(np\)。独立时方差没有交叉协方差，得到 \(np(1-p)\)。对“至多”“至少”，一般把相关柱求和。若问至少有一次成功，反面只剩全失败，直接算 \(1-(1-p)^n\)。`
        ],
        math: [{ label: '二项概率与两个矩', tex: 'P(X=k)=\\binom nk p^k(1-p)^{n-k},\\qquad E(X)=np,\\qquad \\operatorname{Var}(X)=np(1-p)', meaning: '先计算一种成败顺序，再乘成功位置的选法数。' }],
        figure: {
          title: '同一容量下，哪些场景算满位',
          caption: '先在恰好满位、至少满位与超额之间切换，确认边界的柱子何时被高亮。保留容量，再提高到场率，观察风险如何转移。',
          controls: [
            { key: 'n', label: '已预约人数', min: 6, max: 12, step: 1, value: 8 },
            { key: 'p', label: '单人到场概率', min: .1, max: .9, step: .05, value: .7 },
            { key: 'capacity', label: '场地容量', min: 1, max: 6, step: 1, value: 5 },
            { key: 'area', label: '计算哪种事件', options: [{ value: 'exact', label: '恰好满位' }, { value: 'all', label: '至少满位' }, { value: 'overflow', label: '有人没有位置' }], value: 'overflow' }
          ],
          build(v) {
            const n = Number(v.n), p = Number(v.p), c = Number(v.capacity);
            const classify = ([x]) => v.area === 'exact' ? x === c : v.area === 'all' ? x >= c : x > c;
            const pmf = binomialPMF(n, p), active = pmf.filter(classify);
            const operator = { exact: '=', all: '\\ge', overflow: '>' }[v.area];
            const probability = sum(active.map(([, y]) => y));
            return axis([-.5, n + .5], [0, Math.max(...pmf.map(([, y]) => y)) * 1.15], '实际到场人数', '概率质量', {
              xTicks: Array.from({ length: n + 1 }, (_, i) => i).filter(i => n < 10 || i % 2 === 0),
              series: [
                { kind: 'bars', name: '事件以外', color: 'teal', data: pmf.filter(point => !classify(point)), width: .65 },
                { kind: 'bars', name: '纳入计算', color: 'purple', data: active, width: .65 }
              ],
              summary: t`把紫柱相加得到 \(P(X${operator}${c})\approx${fmt(probability, 6)}\)。到场均值为 \(np=${fmt(n * p)}\)，标准差约为 \(\sqrt{np(1-p)}=${fmt(Math.sqrt(n * p * (1 - p)))}\)。`
            });
          }
        },
        guided: {
          prompt: t`四个独立订单各有 \(0.75\) 的概率准时。求恰好三单准时与全部四单准时的概率。`,
          steps: [t`恰好三单准时有 \(\binom43=4\) 种安排。每种取 \(0.75^3(0.25)\)，得 \(0.421875\)。`, t`四单准时只有一种安排，概率 \(0.75^4=0.31640625\)。`],
          answer: t`分别约为 \(0.4219\) 和 \(0.3164\)。因此至少三单准时约 \(0.7383\)。`
        }
      },
      {
        id: 'model-choice',
        title: '先看实验怎么结束，再选模型',
        hook: '两个题目都出现“成功”二字，一个要数总共成功几次，一个要数等到第三次成功需要多久。停下来的规则已经决定了模型。',
        paragraphs: [
          '固定试验数并数成功，选择二项。等待第一次成功，选择几何。等待某个给定次序的成功，选择负二项（negative binomial）。负二项固定要观察到的成功数，试验总次数是随机的；几何是其中第一次成功的特例。',
          '在固定时段内数独立到达且具有恒定平均事件率的事件，常用 Poisson 模型，例如稳定时段里的来电数。若从有限总体不放回取若干件，再数其中带有标签的件数，用超几何（hypergeometric）。抽走一件会改变下一次抽取的组成，普通二项的独立同概率假设不再成立。',
          '经济学中的审计研究可能随机变更申请的一项特征，再比较回电率。单次是否回电可以编码成 Bernoulli。在相同招聘岗位与条件下，如果申请之间可视为独立且其回电机会相同，总回电数可以用二项。实验分配如何安排与计数模型是否合适，都是回答研究问题的一部分。'
        ],
        figure: {
          title: '把实验的停止条件翻译成分布',
          caption: '先读你选中的问题，用一句话判断题目固定了什么，再核对表内的模型和随机量。',
          controls: [{
            key: 'experiment', label: '实验规则', options: [
              { value: 'one', label: '一次试验是否成功' },
              { value: 'fixed', label: '固定次数，数成功数' },
              { value: 'first', label: '等第一次成功' },
              { value: 'third', label: '等第三次成功' },
              { value: 'events', label: '固定时间，数随机到达' },
              { value: 'without', label: '不放回检查固定件数' }
            ], value: 'first'
          }],
          build(v) {
            const examples = {
              one: ['Bernoulli', '一次试验', '成功指标', '独立性在单次试验中不涉及。'],
              fixed: ['二项', '试验总次数', '成功次数', '重复试验独立，成功概率保持相同。'],
              first: ['几何', '目标为首次成功', '总试验次数', '成功就停止，包含成功的那一次。'],
              third: ['负二项', '目标为第三次成功', '总试验次数', '最后一次要成功，之前恰有两次成功。'],
              events: ['Poisson', '观察时段', '事件个数', '模型假设事件以恒定平均速率独立发生。'],
              without: ['超几何', '抽取数与库存组成', '符合条件的件数', '每次不放回，剩余总体随抽取变化。']
            };
            const [model, known, outcome, why] = examples[v.experiment];
            return { cells: { rows: ['模型', '固定的量', '随机的量'], columns: ['判定'], values: [[model], [known], [outcome]], highlights: [[0, 0]] }, summary: why };
          }
        },
        recall: { prompt: '固定检查十件商品的失败数，与一直检查直到发现第一件失败品，使用同一模型吗？', answer: '若各件独立且故障率相同，前者数固定十次中的失败次数，用二项。后者量到首次发现所需次数，用几何。' }
      }
    ],
    takeaway: ['先定义随机变量，列出支持集，并检查所有质量合为一。', 'CDF 读累加，PMF 读单点。整数右尾先把“至少”翻译成准确的补集。', '期望用概率加权，方差用平方偏差。题目的停止条件决定所用计数模型。'],
    worked: {
      prompt: t`一台设备每次启动独立以 \(p=0.40\) 的概率成功。甲进行四次独立启动测试，问至少成功两次的机会。乙会不断启动直到第一次成功，问恰好在第四次成功的机会。两位都想知道各自随机变量的均值与标准差。`,
      steps: [
        t`甲用固定四次的成功计数 \(X\)。\(P(X\ge2)=1-(0.60)^4-4(0.40)(0.60)^3=0.5248\)。`,
        t`甲的均值 \(4(0.40)=1.60\)，标准差 \(\sqrt{4(0.40)(0.60)}\approx0.980\)，量的是成功次数。`,
        t`乙的 \(T\) 从 \(1\) 起算。前三次失败且第四次成功，\(P(T=4)=(0.60)^3(0.40)=0.0864\)。`,
        t`几何均值 \(\frac{1}{0.40}=2.50\)，标准差 \(\sqrt{\frac{0.60}{(0.40)^2}}\approx1.936\)，量的是尝试次数。`
      ],
      answer: t`甲的概率为 \(0.5248\)，均值为 \(1.60\)，标准差约为 \(0.980\)。乙的相应数值为 \(0.0864,\ 2.50,\ 1.936\)。`
    }
  });
})();
