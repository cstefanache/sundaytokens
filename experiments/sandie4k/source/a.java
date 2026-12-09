import java.applet.Applet;
import java.awt.*;
import java.awt.event.MouseEvent;
import java.awt.image.BufferedImage;

public class a extends Applet implements Runnable {

    int[][] ls = new int[][]{
            {89, 49, 59, 211, 100, 30, 25, 2, 7}, {11, 96, 167, 96, 167, 96, 192, 45, 131, 133, 131, 239, 166, 95, 166, 128, 211, 238, 288, 161}, {153, 156, 0},
            {89, 49, 202, 190, 50, 20, 25, 0, 2}, {}, {},
            {52, 48, 234, 191, 50, 40, 25, 1, 4}, {11, 87, 169, 87, 169, 87, 169, 238}, {},
            {78, 46, 234, 206, 70, 30, 25, 1, 8}, {157, 114, 157, 11, 157, 129, 157, 239, 11, 171, 78, 238, 210, 12, 288, 90}, {},
            {143, 25, 144, 149, 100, 20, 25, 2, 7}, {95, 171, 95, 111, 95, 111, 193, 111, 193, 111, 193, 167, 224, 238, 288, 174, 72, 237, 11, 176}, {},
            {139, 43, 142, 230, 100, 40, 25, 2, 4}, {120, 238, 120, 214, 128, 213, 155, 213, 163, 212, 163, 238}, {141, 87, 0, 140, 196, 0},
            {84, 95, 215, 91, 100, 20, 25, 3, 9}, {79, 177, 222, 177, 148, 54, 148, 144, 60, 82, 82, 52, 82, 52, 217, 52, 217, 52, 241, 72, 223, 159, 223, 191, 79, 176, 67, 163}, {},
            {249, 38, 141, 208, 100, 15, 25, 2, 8}, {289, 81, 105, 81, 105, 81, 105, 149, 105, 167, 105, 239, 106, 176, 235, 176, 289, 175, 225, 239, 74, 11, 11, 74}, {},
            {89, 49, 59, 211, 100, 30, 25, 2, 7}, {11, 96, 167, 96, 167, 96, 192, 45, 131, 133, 131, 239, 166, 95, 166, 128, 211, 238, 288, 161}, {153, 156, 0},
            {86, 114, 177, 110, 100, 20, 25, 2, 8}, {60, 79, 236, 79, 59, 150, 236, 150, 147, 78, 147, 149, 76, 173, 144, 217, 144, 217, 209, 175, 123, 30, 169, 30}, {},
            {33, 26, 265, 211, 200, 40, 25, 3, 8}, {60, 11, 60, 133, 127, 132, 127, 239, 190, 12, 190, 130, 240, 130, 240, 239}, {},
            {26, 18, 280, 13, 1000, 1000, 25, 51, 59}, {93, 95, 93, 148, 93, 95, 122, 95, 94, 117, 109, 117, 140, 117, 140, 148, 167, 116, 167, 148, 168, 121, 172, 118, 172, 118, 181, 118, 181, 118, 186, 123, 186, 123, 186, 148}, {139, 104, 0},
    };

    int w = 300, h = 250;
    int a[] = new int[1024]; //details
    int l[] = new int[1024]; //lines
    int f[] = new int[1024]; //fans


    Color c[] = new Color[]{Color.black, Color.white, Color.blue, Color.darkGray, Color.green, Color.red};

    BufferedImage q = new BufferedImage(w + 3, h + 60, 1);

    @Override
    public void start() {
        enableEvents(AWTEvent.MOUSE_EVENT_MASK);

        new Thread(this).start();
    }

    public void run() {

        Graphics2D g = (Graphics2D) q.getGraphics();
        Graphics2D g2 = null;
        g.setStroke(new BasicStroke(2));


        int x[] = new int[3000];
        int y[] = new int[3000];

        float vy[] = new float[3000];
        float vx[] = new float[3000];
        float u[] = new float[1024];
        int i;

        long nf;

        a[1] = -1;
        a[71] = 0;

        while (true) {

            //Reset level
            if (a[1] == -1) {

                a[4] = a[5] = a[30] = a[7] = a[3] = a[2] = 0; //set number of generated particles, step, succeeded to 0

                //Copy level data
                for (i = 0; i < ls[a[0] * 3].length; i++) {
                    a[10 + i] = ls[a[0] * 3][i];
                }

                //Copy lines
                for (i = 0; i < ls[a[0] * 3 + 1].length; i++) {
                    l[i] = ls[a[0] * 3 + 1][i];
                    a[2]++;
                }

                //Copy fans
                for (i = 0; i < ls[a[0] * 3 + 2].length; i++) {
                    f[i] = ls[a[0] * 3 + 2][i];
                    a[3]++;
                }

                a[1] = 0; //Set command to 0
                a[6] = ls[a[0] * 3][5]; //needed
            }

            a[81] = a[6] - a[7];


            //Render
            g.setColor(c[0]);
            g.fillRect(0, 0, w, h + 60);


            g.setColor(c[1]);
            g.fillRect(10, 10, w - 20, h - 20);
            g.drawString("Needed: " + a[81] + " left: " + (a[14] - a[5]), 10, 295);

            g.setColor(c[4]);
            g.drawString("Clear", 10, 255);
            g.drawString("Stop", 10, 270);


            nf = System.nanoTime();
            do {

                g.setColor(c[3]);
                for (i = 0; i < a[2]; i += 4) {
                    g.drawLine(l[i], l[i + 1], l[i + 2], l[i + 3]);
                }

                for (i = 0; i < a[3]; i += 3) {
                    f[i + 2] = (f[i + 2] += 10) > 360 ? 0 : f[i + 2];
                    g.fillArc(f[i] - 4, f[i + 1] - 4, 8, 8, f[i + 2], 90);
                    g.fillArc(f[i] - 4, f[i + 1] - 4, 8, 8, f[i + 2] + 180, 90);
                }

                if (a[4] == 5) {
                    a[4] = 0;
                    a[5] = 0;
                    a[7] = 0;
                } else if (a[4] == 1) {
                    if (a[5] < a[14] && a[30]++ > a[16]) {
                        a[30] = 0;
                        x[a[5]] = a[10];
                        y[a[5]] = a[11];
                        vx[a[5] * 3] = vy[a[5] * 3] = 0;
                        //vx[a[5] * 3] = 2;
                        a[5]++;
                    }


                    for (i = 0; i < a[5]; i++) {

                        q.setRGB(x[i], y[i], c[1].getRGB());
                        a[33] = q.getRGB(x[i], y[i] + 1);

                        a[34] = q.getRGB(x[i], (int) (y[i] + vy[i * 3 + 1]));
                        a[35] = q.getRGB((int) (x[i] + vx[i * 3 + 1]), y[i]);

                        a[36] = q.getRGB(x[i] - 1, y[i]);
                        a[37] = q.getRGB(x[i] + 1, y[i]);

                        a[38] = q.getRGB(x[i] - 1, y[i] + 1);
                        a[39] = q.getRGB(x[i] + 1, y[i] + 1);

                        if (vy[i * 3] <= 0 && a[33] == -1) { //no kinetic energy - can freefall
                            vy[i * 3] = 3;
                            vy[i * 3 + 1] = 1;
                            vy[i * 3 + 2] = 1;
                        } else if (a[36] != -1 && a[37] != -1) {
                            vx[i * 3] = 0;
                            vy[i * 3] = 0;
                        } else {
                            //If going down add some energy
                            vy[i * 3] += (vy[i * 3 + 1] >= 0.0f ? 0.2f : -0.2f);

                            if (vy[i * 3] < 0.8) {
                                vy[i * 3] = 0;
                            } else if (a[34] != -1) {
                                vy[i * 3 + 1] *= -1;
                                vy[i * 3] *= 0.5;
                                vx[i * 3] *= 0.6;

                                if (a[36] != -1 || a[37] != -1) {
                                    vx[i * 3] = (float) (1.4 * vy[i * 3]);
                                    vx[i * 3 + 1] = a[37] != -1 ? -1 : 1;
                                }
                            } else if ((vy[i * 3 + 2] -= 0.1) <= 0) {
                                vy[i * 3 + 2] = 4 / vy[i * 3];
                                y[i] += vy[i * 3 + 1];
                            }
                        }

                        if (a[33] != -1 && a[38] != -1 && a[39] != -1) {
                            vx[i * 3] *= 0.95;
                        }


                        if (vx[i * 3] < 3) {
                            vx[i * 3] = 0;
                        } else if (a[35] != -1) {
                            vx[i * 3 + 1] *= -1;
                            vx[i * 3] *= 0.7;
                        } else if ((vx[i * 3 + 2] -= 0.1) <= 0) {
                            vx[i * 3 + 2] = 10 / vx[i * 3];
                            x[i] += vx[i * 3 + 1];
                        }

                        if (a[33] != -1 && vx[i * 3] <= 0 && vy[i * 3] <= 0) {
                            if (Math.random() > 0.5) {
                                if (a[39] == -1 && a[37] == -1) {
                                    vx[i * 3] = 5;
                                    vx[i * 3 + 1] = 1;
                                }
                            } else if (a[38] == -1 && a[36] == -1) {
                                vx[i * 3] = 5;
                                vx[i * 3 + 1] = -1;
                            }
                        }

                        //Fan logic
                        for (int n = 0; n < a[3]; n += 3) {
                            u[0] = x[i] - f[n];
                            u[1] = y[i] - f[n + 1];

                            if (Math.abs(u[0]) < 15 && Math.abs(u[1]) < 15) {
                                vx[i * 3] += 20 - Math.abs(u[0]);
                                vy[i * 3] += Math.abs(u[1] < 0 ? u[1] * 0.2 : 0);
                                vx[i * 3 + 1] = (u[0] < 0 ? -1 : 1);
                                vy[i * 3 + 1] = (u[1] < 0 ? -1 : 1);
                            }

                        }

                        if (x[i] >= a[12] - 1 && x[i] <= a[12] + 3 && y[i] >= a[13] - 1 && y[i] <= a[13] + 3) {
                            x[i] = 1;
                            y[i] = 1;
                            a[7]++;
                        }

                        if (a[6] - a[7] == 0) {
                            a[1] = -1;
                            a[0]++;
                            break;
                        }

                        q.setRGB(x[i], y[i], c[2].getRGB());
                    }

                } else {
                    g.setColor(c[4]);
                    g.drawString("Start", 265, 255);
                    g.setColor(c[1]);
                    g.drawString("Fan " + (a[17] - a[3] / 3), 155, 255);
                    g.drawString("Line " + (a[18] - a[2] / 4), 155, 270);

                    if (a[1] == 2) {
                        g.drawRect(150, 250, 2, 2);
                    } else if (a[1] == 3 || a[1] == 4) {
                        g.drawRect(150, 265, 2, 2);
                    }

                    if (a[1] == 4) {
                        try {
                            a[74] = getMousePosition().x / 2;
                            a[75] = getMousePosition().y / 2;
                            g.setColor(Color.lightGray);
                            g.drawLine(a[72], a[73], a[74], a[75]);
                        } catch (Exception e) {
                        }
                    }

                }

                g.setColor(c[2]);
                g.drawRect(a[10] - 1, a[11] - 3, 3, 1);

                g.setColor(c[5]);
                g.drawRect(a[12], a[13], 3, 1);

                g.setColor(c[4]);
                if (a[81] == 1) {

                    g.drawString("Last one!", 130, 50);
                }


                nf += (a[81] > 1 ? 3 * 1e6 : 6 * 1e7);
            } while (nf < System.nanoTime());


            u[1000] += 0.55;
            // show the hidden buffer
            if (u[1000] > 3) {
                u[1000] = 0;
                if (g2 == null) {
                    g2 = (Graphics2D) getGraphics();
                    requestFocus();
                    g2.scale(2, 2);
                } else {
                    g2.drawImage(q, 0, 0, null);

                }
            }

            while (nf - System.nanoTime() > 0) {
                Thread.yield();
            }
        }

    }

    @Override
    protected void processMouseEvent
            (MouseEvent
                     e) {
        a[8] = e.getX() / 2;
        a[9] = e.getY() / 2;

        if (e.getButton() == MouseEvent.BUTTON1) {


            if (a[8] > 260 && a[8] < 295 && a[9] > 240 && a[9] < 255 && a[4] != 1) {
                a[4] = 1; //start
            } else if (a[8] > 10 && a[8] < 40 && a[9] > 240 && a[9] < 255) {
                a[1] = -1; //clear
            } else if (a[8] > 10 && a[8] < 40 && a[9] > 255 && a[9] < 270) {
                a[4] = 5; //reset
            } else if (a[8] > 154 && a[8] < 176 && a[9] > 240 && a[9] < 255) {
                a[1] = 2;
            }
            if (a[8] > 154 && a[8] < 180 && a[9] > 255 && a[9] < 270) {
                a[1] = 3;
            }


            if (a[8] > 10 && a[8] < 300 && a[9] > 10 && a[9] < 240 && a[4] != 1) {

                if (a[1] == 4) {
                    l[a[2]++] = a[72];
                    l[a[2]++] = a[73];
                    l[a[2]++] = a[8];
                    l[a[2]++] = a[9];
                    a[1] = 3;
                } else if (a[1] == 2 && a[17] - a[3] / 3 > 0 && a[71] == 0) {
                    f[a[3]++] = a[8];
                    f[a[3]++] = a[9];
                    f[a[3]++] = 0;
                } else if (a[1] == 3 && a[18] - a[2] / 4 > 0) {
                    a[72] = a[8];
                    a[73] = a[9];
                    a[1] = 4;
                } else if (a[1] == 6) {
                    a[10] = a[8];
                    a[11] = a[9];
                    ls[0][0] = a[8];
                    ls[0][1] = a[9];
                } else if (a[1] == 7) {
                    a[12] = a[8];
                    a[13] = a[9];
                    ls[0][2] = a[8];
                    ls[0][3] = a[9];
                }

                a[71] = a[71] > 2 ? 0 : a[71] + 1;

            } else {
                a[71] = a[71] == 3 ? 0 : a[71];
            }

        }
    }

}
