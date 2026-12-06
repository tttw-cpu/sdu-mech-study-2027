window.studyEnglish = [
  {
    id: "english",
    title: "专业英语",
    short: "阅读 · 翻译 · 写作",
    group: "英语与考核",
    summary: "用制造场景练习阅读证据、理解术语、英汉互译和短摘要写作。答题时保留条件、因果强度、量值和单位。",
    topics: [
      {
        title: "摘要阅读与证据定位",
        type: "英语阅读",
        concept: "按研究问题、对照设置、评价指标、结果与结论定位信息。阅读时圈出 only、under、suggest 等限定词。将实际测到的结果与作者提出的解释分别记录。",
        cue: "先写比较对象和控制条件，再给方向与数值，最后说明结论适用的范围。区分百分比变化和绝对差值。",
        question: "阅读并回答三个问题。\n\nDuring finish turning of identical steel shafts, the researchers compared uncoated and coated inserts at the same cutting speed, feed and depth of cut. After 20 minutes of cutting, the coated insert showed flank wear of 0.16 mm, compared with 0.24 mm for the uncoated insert. Surface roughness was not measured.\n\n① 控制了哪些条件？② 以未涂层刀片为基准，后刀面磨损量降低了约百分之多少？③ 这些结果能直接支持哪一项加工结论？",
        answer: "① 工件为相同的钢轴，切削速度、进给量、切深相同，取相同切削时长后的测量值比较。② 降低 (0.24 − 0.16) / 0.24 × 100% ≈ 33.3%，绝对差为 0.08 mm。③ 在给定条件下，涂层刀片在切削 20 min 后的后刀面磨损量较低。文中未测量表面粗糙度，表面质量改善仍待验证。"
      },
      {
        title: "从语境判断制造术语",
        type: "英语阅读",
        concept: "以对象和测量动作识别术语。flank wear 指后刀面磨损，built-up edge 指积屑瘤，chatter 指颤振，radial runout 指径向跳动。feed 可能指每转进给量或进给速度，需结合 feed per revolution、feed rate 及单位判断。",
        cue: "朗读后复述「谁在变、测到了什么」。渐变的尺寸偏差、宽带噪声、周期波纹等现象可提供排查线索，成因还需验证。",
        question: "解释句中三个术语，并用中文概括结果。\n\nDuring shaft turning, reducing the feed per revolution from 0.20 to 0.10 mm/rev made the tool marks less pronounced, but chatter persisted. Radial runout measured at the bearing journal remained below 0.01 mm.\n\n术语为 feed per revolution、chatter 和 radial runout。",
        answer: "feed per revolution 是车削时工件每转一圈，刀具沿进给方向移动的距离，本句单位为 mm/rev。chatter 是加工颤振。radial runout 是工件绕指定基准轴线转动一周时，测头在同一截面测得的最大与最小径向读数之差，本句的测量位置为轴承配合轴颈。降低每转进给量后，刀痕变得不明显，颤振仍存在，轴颈处径向跳动仍低于 0.01 mm。"
      },
      {
        title: "英文工艺段落翻成中文",
        type: "英汉互译",
        concept: "先找主谓和转折，再将修饰关系译清。把 wear progression 译成磨损发展，thermal drift 译成热漂移。译文保留 may、likely、was associated with 所表达的证据强度。",
        cue: "核对对象、条件、方向、数字与单位。遇到相关关系，使用「与……有关」或「与……相关」。",
        question: "翻译下列段落。\n\nThe diameter drift was associated with thermal expansion during spindle warm-up. With a fresh insert and the same machining program, the dimensional shift remained within 4 μm after the machine reached thermal equilibrium. This suggests that a warm-up procedure may improve dimensional consistency under the tested conditions.",
        answer: "直径漂移与主轴预热过程中的热膨胀有关。使用全新刀片和相同加工程序，机床达到热平衡后，尺寸偏移保持在 4 μm 以内。这表明在所测试的条件下，预热程序可能提高尺寸一致性。\n\n自评时检查「预热期间」与「达到热平衡后」是否区分，4 μm 是否保留，「相关」和「可能」是否准确。"
      },
      {
        title: "中文工艺描述译成英文",
        type: "英汉互译",
        concept: "英译可按目的、操作、测量条件组织。用 to reduce 或 to isolate 表达目的，用 keep ... constant 表示控制变量，用 at the same location 标明测点。",
        cue: "先画出因果和对照关系，再把每一步写成完整句。用缩写时统一定义，优先选通用术语。",
        question: "将下列工艺描述译成英文。\n\n为了减小薄壁件的装夹变形，我们降低了夹紧力，并在靠近切削区的位置增加支撑。切削参数保持不变。加工后卸除夹紧力，再在相同位置测量工件壁厚。",
        answer: "To reduce clamping-induced deformation of the thin-walled part, we reduced the clamping force and added support near the cutting zone. The cutting parameters were kept constant. After machining, we released the clamping force and measured the wall thickness at the same locations.\n\n检查译文是否区分夹紧与切削，是否写明松夹先于测量，以及测量位置保持一致。"
      },
      {
        title: "工程短摘要写作",
        type: "英语表达",
        concept: "用三到四句写明目的、对照、量化结果和适用条件。过去时用于已执行的试验，can 或 may 可用于有条件的工程推论。摘要可用评价指标代替笼统的 good、efficient。",
        cue: "评分练习可看四项。是否交代对照，是否保留关键数值，是否限定结论，是否语句完整。",
        question: "根据以下信息写一段 45–65 词的英文摘要。\n\n目标为降低铝合金薄壁件的加工后变形。比较原夹具与增设辅助支撑的夹具，切削参数相同。卸夹后测得最大变形分别为 0.12 mm 和 0.07 mm。数据只来自这一工况。",
        answer: "We evaluated an auxiliary support for reducing the deformation of a thin-walled aluminum alloy part. The original fixture and the supported fixture were compared using identical cutting parameters. After unclamping, the maximum deformation decreased from 0.12 to 0.07 mm. Under these machining conditions, the added support reduced the measured deformation.\n\n可用 fixture with auxiliary support 替换 supported fixture。保留卸夹测量时点和工况限制。"
      },
      {
        title: "图表趋势与定量表述",
        type: "英语表达",
        concept: "用 increased from A to B 描述起止值，用 increased by C 描述绝对变化。用 approximately、levelled off、within 表达近似、趋稳与范围。描述趋势时逐句区分观测和推断。",
        cue: "先给物理量与单位，再给区间或走向，最后用证据限定因果判断。百分比或百分点评估需明确基准。",
        question: "一条数控加工记录显示，前 20 件工件的外径从 39.995 mm 逐渐升至 40.010 mm，之后保持在 40.009–40.011 mm。用两句英文描述这一趋势，并明确这个数据能否单独确定原因。",
        answer: "The outside diameter increased by 15 μm, from 39.995 to 40.010 mm, over the first 20 parts. It then remained between 40.009 and 40.011 mm, but the data alone do not identify the cause of the shift.\n\n15 μm 取自 0.015 mm 的单位换算。两句分别提供变化量和随后波动范围，未将尺寸漂移自动归因于主轴升温或刀具磨损。"
      }
    ]
  },
  {
    id: "interview",
    title: "英语口语与材料",
    short: "陈述 · 追问 · 证明",
    group: "英语与考核",
    summary: "把个人经历、项目贡献和研究计划说成可核对的短答案。先准备外语证明和专业术语，再用录音练习英文介绍与追问。",
    topics: [
      {
        title: "一分钟英文自我介绍",
        type: "英语表达",
        concept: "按当前方向、代表项目、本人贡献、读博兴趣组织一段口头陈述。用 I designed、I measured 或 I analyzed 说明自己的责任，必要时用 we 交代团队工作。",
        cue: "控制在约一分钟。每段至少给一个具体对象、动作或指标，并用真实数据替换范例内容。",
        question: "假设某考生硕士阶段做过小型加工夹具设计，主要负责测力装置和尺寸数据分析，想继续研究制造过程监测。请给出一份英文介绍示范，并指出其中哪些部分要换成自己的信息。",
        answer: "Good morning. My master's work focused on fixture design and dimensional control in machining. In one project, our team studied how clamping force affected the final dimensions of thin-walled parts. I designed a setup to measure clamping force and analyzed dimensional data after the parts were released. The project taught me how to separate process variation from measurement variation. For doctoral research, I would like to study process monitoring and use measurements to make machining more consistent. I am particularly interested in how we can validate monitoring methods under changing production conditions.\n\n练习时替换研究方向、项目对象、本人职责、验证方法和读博问题。实际陈述可增加一项可信的定量结果。"
      },
      {
        title: "说清研究问题、方法与贡献",
        type: "英语表达",
        concept: "先点明工程问题及为什么重要，再说明对照如何设计、用了什么指标、你亲手做了什么。结果最好用相对或绝对变化加上基准条件。",
        cue: "依次说问题、设计、结果和贡献。团队结果用 we，个人动作用 I，界定证据时用 in our tests 等短语。",
        question: "回答这个追问。\n\nWhat was the main engineering problem in your project, and what did you contribute?\n\n练习设定为薄壁件松夹后尺寸失稳。你负责夹具方案与重复测量。试验中最大变形从 0.12 mm 降到 0.07 mm。",
        answer: "The main problem was deformation after unclamping, which affected dimensional accuracy. I designed a fixture with an auxiliary support and planned repeated measurements after unclamping. We kept the cutting parameters constant and compared the original and modified fixtures. In our tests, the measured maximum deformation fell from 0.12 to 0.07 mm. My main contribution was the fixture design and the measurement plan.\n\n给分点包括问题影响、本人贡献、对照条件和带单位的结果。"
      },
      {
        title: "回应局限与下一步验证",
        type: "英语表达",
        concept: "承认具体的证据边界后，说明哪项新试验能补足它。给出可操纵的因素、保持不变的条件、重复方式及评价指标。用 generalize、repeatability、baseline 等表达。",
        cue: "先给局限，再解释它影响哪项结论，最后交代可执行的补充试验。",
        question: "回答追问。\n\nHow would you find out whether your monitoring method works across different materials?\n\n目前模型只在一种铝合金和一个刀具类型上验证。",
        answer: "Our current results apply to one aluminum alloy and one tool type. I would first evaluate the existing model on new materials within a common feasible cutting range and record any changes in tool or cutting conditions. For each condition, I would collect repeated signals and compare the predictions with independently measured flank wear. I would keep the evaluation data separate from any data used to update the model. This would show where the original model transfers and where it needs recalibration.\n\n可进一步说明按加工批次划分训练集和评估集，避免同一批次的相近信号同时出现在两者中。"
      },
      {
        title: "听清问题后给出技术判断",
        type: "英语表达",
        concept: "遇到范围不明的追问，先用一句话确认对方关注的对象或测量时点。回答时先给判断和依据，再补一个能验证判断的操作。",
        cue: "澄清可用 Do you mean ...? 证据不足时可答 My initial hypothesis would be ..., and I would test it by ...。",
        question: "练习追问并给出两句回答。\n\nCould the change you observed come from the measurement process itself?\n\n你测到工件外径在前 20 件中逐渐增大，手头只有加工后测得的外径。",
        answer: "Do you mean drift in the measuring instrument or temperature effects on the part during measurement? I would remeasure a reference artifact throughout the run and recheck selected parts after they cool to a common temperature, then compare those results with the original readings.\n\n参考件复测帮助判断量具漂移，工件在相同温度下复测帮助判断工件温度的影响。若两者控制后趋势仍在，再进入机床热漂移和刀具磨损的排查。"
      },
      {
        title: "用英文说出博士研究设想",
        type: "英语表达",
        concept: "用问题、可实施方法和成败指标给出初步计划。将拟研究对象、数据来源和验证条件说具体，避免把实验假设描述成已经取得的结论。",
        cue: "可用 I would like to investigate ...、I would measure ...、I would assess ... 连成三到四句。目标和指标一一对应。",
        question: "回答 What research question would you like to investigate during your PhD? 用机床热误差补偿举例，说明你的第一个试验与评价标准。",
        answer: "I would like to investigate whether a small set of temperature measurements can predict thermal drift during spindle warm-up. As a first step, I would record temperatures at several machine locations and independently measure tool-to-workpiece displacement over repeated warm-up cycles. I would fit a baseline model and test it on separate cycles, including cycles at a different spindle speed. The main criterion would be whether compensation reduces the residual displacement in those tests.\n\n自评时检查输入、基准测量、独立验证和残差指标是否都有交代。"
      },
      {
        title: "外语水平证明与材料核对",
        type: "材料准备",
        concept: "将已有成绩报告按考试名称、考试日期、分数、版本与文件路径整理。报考时逐条核对当年的接受类型、有效期条件、填写字段、文件格式和原件要求。",
        cue: "把已有证明和待确认的要求写在同一张清单上。先核对姓名、证件与考试信息，再核对文件清晰度、页数与上传状态。",
        question: "手头有一份英语等级考试成绩报告和一份较早的其他考试成绩。2027 年学院外语考核要求尚待核实。写一份四步准备清单。",
        answer: "① 分别记录考试全称、考试日期、成绩、报告编号及可用于核对的原件或电子报告。② 按学校和学院公布的当年要求确认接受的考试类型、最低条件、有效期、分数填法及提交材料。③ 将符合要求的证明按规定整理，核对个人信息、分数、日期和扫描清晰度。④ 报名提交后检查系统状态，按考核通知准备复核材料。\n\n在确认条款之前，保留两份报告并把有效性标为待确认。"
      }
    ]
  }
];
