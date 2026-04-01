// HSK 4 Reading Part 2: Arranging sentences (排列顺序)
// These test the student's understanding of Chinese conjunctions, logic, and context.

export const HSK4_READING_PART2_DATA = [
  // SET 1
  {
    set: 1,
    type: 'ordering',
    sentences: {
      A: "所以我很少看电视",
      B: "除非有特别好的电视节目",
      C: "现在网上的节目很丰富"
    },
    answer: "C A B",
    explanation: "C sets the context (Internet programs are rich). A states the result (so I rarely watch TV). B gives an exception (unless there's a very good TV program)."
  },
  {
    set: 1,
    type: 'ordering',
    sentences: {
      A: "只有通过了考试",
      B: "你必须每天坚持学习",
      C: "才能进入这所大学"
    },
    answer: "B A C",
    explanation: "B is the core requirement (You must insist on studying daily). A and C make a '只有...才...' (only if... then...) conditional structure."
  },
  {
    set: 1,
    type: 'ordering',
    sentences: {
      A: "比如，有些人喜欢运动，有些人喜欢读书",
      B: "这完全是因为每个人的性格不同",
      C: "由于生活环境不同，每个人的爱好也不一样"
    },
    answer: "C A B",
    explanation: "C starts by stating a general rule (because of environments, hobbies differ). A gives examples (for example, sports vs reading). B concludes the deeper reason."
  },
  
  // SET 2
  {
    set: 2,
    type: 'ordering',
    sentences: {
      A: "虽然他失败了很多次",
      B: "但他从来没有放弃过梦想",
      C: "最终他成功了"
    },
    answer: "A B C",
    explanation: "A begins the '虽然' (although) clause. B follows with the '但是' (but) clause. C provides the final chronological conclusion."
  },
  {
    set: 2,
    type: 'ordering',
    sentences: {
      A: "这就要求我们需要有更好的沟通能力",
      B: "不仅是因为工作压力越来越大",
      C: "现代社会变化很快"
    },
    answer: "C B A",
    explanation: "C sets the macro context (modern society changes fast). B adds a related fact (not only is work pressure increasing). A concludes the result (this requires better communication)."
  },
  {
    set: 2,
    type: 'ordering',
    sentences: {
      A: "请大家不要忘记带好自己的行李",
      B: "列车快要进站了",
      C: "准备下车的旅客"
    },
    answer: "B C A",
    explanation: "B gives the situational update (Train is arriving). C addresses the specific audience (Passengers preparing to exit). A gives them the instruction."
  },

  // SET 3
  {
    set: 3,
    type: 'ordering',
    sentences: {
      A: "其实并不是这样的",
      B: "很多人以为最便宜的商品质量一定差",
      C: "有时候打折的商品质量也很好"
    },
    answer: "B A C",
    explanation: "B introduces a common misconception. A rejects that misconception (actually it's not like that). C provides the correct alternative fact."
  },
  {
    set: 3,
    type: 'ordering',
    sentences: {
      A: "因为那里有一家非常有名的面馆",
      B: "我建议你去王府井逛逛",
      C: "你可以尝尝正宗的老北京炸酱面"
    },
    answer: "B A C",
    explanation: "B is the main action/suggestion. A explains the reason for the suggestion. C expands on what you can do there."
  },
  {
    set: 3,
    type: 'ordering',
    sentences: {
      A: "并且价格还算合理",
      B: "这家酒店的服务真的很不错",
      C: "下次出差我还会选择住在这里"
    },
    answer: "B A C",
    explanation: "B makes the primary observation. A makes an additional positive point (并且 = moreover). C states the future action caused by these points."
  },

  // SET 4
  {
    set: 4,
    type: 'ordering',
    sentences: {
      A: "即使你遇到了困难",
      B: "也要勇敢地去面对",
      C: "不要轻易说放弃"
    },
    answer: "A B C",
    explanation: "'即使...也...' (even if... still...) means A must come before B. C is the concluding advice (don't easily give up)."
  },
  {
    set: 4,
    type: 'ordering',
    sentences: {
      A: "她不仅平时工作非常努力",
      B: "而且周末还去学习外语",
      C: "真是个值得学习的榜样"
    },
    answer: "A B C",
    explanation: "'不仅...而且...' (not only... but also...) requires A before B. C concludes the sentiment (truly a role model worth learning from)."
  },
  {
    set: 4,
    type: 'ordering',
    sentences: {
      A: "然后我们再去看电影",
      B: "你觉得怎么样",
      C: "我们先去餐厅吃饭"
    },
    answer: "C A B",
    explanation: "'先...然后...' (first... then...) indicates C comes before A. B asks for an opinion on the proposed plan."
  },

  // SET 5
  {
    set: 5,
    type: 'ordering',
    sentences: {
      A: "无论是对大人还是小孩",
      B: "阅读都是一种极好的习惯",
      C: "它能帮助我们开阔眼界"
    },
    answer: "A B C",
    explanation: "A introduces the scope ('无论是...' no matter...). B states the main thesis (reading is a great habit). C explains why (it broadens horizons)."
  },
  {
    set: 5,
    type: 'ordering',
    sentences: {
      A: "随着年龄的增长",
      B: "我对这个问题的看法也变了",
      C: "以前我觉得钱是最重要的"
    },
    answer: "A C B",
    explanation: "A establishes a timeline (as age increases). C states the past state. B states the current changed perspective."
  },
  {
    set: 5,
    type: 'ordering',
    sentences: {
      A: "所以每天锻炼身体",
      B: "健康是第一位的",
      C: "对老年人来说特别重要"
    },
    answer: "B A C",
    explanation: "B gives the foundational statement (Health is first). A provides the logical next step (so daily exercise). C targets the specific demographic (is especially important for elderly)."
  }
];
