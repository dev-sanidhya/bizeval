const T=require('../mktest.js')(__dirname);const {ctx}=T;
T.truthy('thanks is positive',ctx.emotion('Perfect, thanks so much!')>0);
T.truthy('refund and worst is negative',ctx.emotion('I want a refund. This is the worst')<0);
T.truthy('shouting is more negative',ctx.emotion('FIX THIS NOW')<ctx.emotion('fix this now'));
T.truthy('exclamations are more negative',ctx.emotion('Fix this!!')<ctx.emotion('Fix this'));
T.eq('neutral',ctx.emotion('Can I change my address?'),0);
T.eq('empty',ctx.emotion(''),0);
T.eq('words tokenised',ctx.words("Hi, it's me!"),['hi',"it's",'me']);
T.eq('identical text',ctx.jaccard('a b c','a b c'),1);T.eq('disjoint text',ctx.jaccard('a b','c d'),0);T.near('half overlap',ctx.jaccard('a b c','a b d'),0.5);
const cs=JSON.parse(ctx.SAMPLE_INPUTS[0]);
const j1=ctx.judge(cs[0]);
T.eq('happy conversation resolved',j1.resolved,true);T.truthy('mood improved',j1.last>j1.first);T.eq('no flags',j1.flags.length,0);
const j2=ctx.judge(cs[1]);
T.eq('angry conversation not resolved',j2.resolved,false);
T.truthy('both ends are negative',j2.first<0&&j2.last<0);
T.eq('repeat detected',j2.repeats,1);
T.eq('asked for a human',j2.askedHuman,true);T.eq('no handover',j2.handed,false);
T.truthy('flags include the missed handover',j2.flags.some(f=>f.indexOf('asked for a person')>-1));
T.truthy('flags include the repeat',j2.flags.some(f=>f.indexOf('repeated itself')>-1));
T.truthy('ended angry',j2.last<=-2);
const j3=ctx.judge(cs[2]);
T.eq('neutral ending is not resolved',j3.resolved,false);
// handover counts
const h=ctx.judge({id:'h',turns:[{role:'customer',text:'Let me speak to a manager'},{role:'agent',text:'Transferring you to a manager now.'},{role:'customer',text:'Thanks, great'}]});
T.eq('handover recorded',h.handed,true);T.eq('resolved after handover',h.resolved,true);
// empty customer turns do not crash
T.eq('no customer turns',ctx.judge({id:'x',turns:[{role:'agent',text:'hello'}]}).resolved,false);
// run
const out=ctx.run(ctx.SAMPLE_INPUTS);
T.eq('five stats',out.stats.length,5);T.eq('conversations',out.stats[0][1],3);T.eq('one in three looks resolved',out.stats[1][1],'33%');
T.eq('one needed a human',out.stats[3][1],1);
T.eq('worst conversation first',out.items[0].title,'c-102');T.eq('worst is high severity',out.items[0].sev,'high');
T.eq('table row per conversation',out.table.rows.length,3);
T.truthy('bad json',ctx.run(['{x']).error.indexOf('valid JSON')>-1);T.truthy('bad shape',ctx.run(['[{"id":1}]']).error.indexOf('Expected')===0);
T.done();
